"""Download NOAA CRW 5-km map snapshots, July 2023–December 2024.
Run: python download_coral_heat_stress_map.py
Requires internet, Python 3.9+, no third-party packages.
Outputs regional CSV files, compressed CSV copies, and compact JSON for the browser map.
"""
import csv
import gzip
import io
import json
import math
import shutil
import time
from collections import Counter
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen, Request

BASE = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.csv'
BACKUP = 'https://upwell.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.csv'
# Approximate rectangular viewing areas, not actual reef boundaries.
REGIONS = {
    'Florida Keys': (25.525, 24.375, -82.125, -79.975),
    'Main Hawaiian Islands': (22.525, 18.775, -160.325, -154.675),
    'Northern Great Barrier Reef': (-10.675, -18.025, 142.025, 147.525),
}
VARS = ['CRW_BAA_7D_MAX', 'CRW_BAA', 'CRW_DHW', 'CRW_HOTSPOT', 'CRW_SST', 'CRW_SSTANOMALY']
LABELS = ['No Stress','Bleaching Watch','Bleaching Warning','Alert Level 1','Alert Level 2','Alert Level 3','Alert Level 4','Alert Level 5']
FIELDS = ['region','date','latitude','longitude','alert_7day_max','alert_daily','degree_heating_weeks','hotspot_c','sst_c','sst_anomaly_c','alert_7day_label','source_url']
MONTHS = [f'{y}-{m:02d}-01' for y in (2023,2024) for m in range(1,13) if y==2024 or m>=7]

def num(s):
    try:
        v=float(s)
        return v if math.isfinite(v) else None
    except (TypeError, ValueError):
        return None

def fetch(region, day):
    north,south,west,east = REGIONS[region]
    constraint=f'[({day}T12:00:00Z)][({north}):1:({south})][({west}):1:({east})]'
    query=quote(','.join(v+constraint for v in VARS),safe=',')
    last=None
    for base in (BASE,BACKUP):
        url=base+'?'+query
        try:
            with urlopen(Request(url,headers={'User-Agent':'CoralReefEducation/1.0'}),timeout=120) as resp:
                text=resp.read().decode('utf-8-sig')
            reader=csv.DictReader(io.StringIO(text)); next(reader,None) # ERDDAP units row
            if not set(['time','latitude','longitude']+VARS).issubset(reader.fieldnames or []):
                raise ValueError('Unexpected ERDDAP response header')
            rows=[]
            for r in reader:
                a=num(r['CRW_BAA_7D_MAX']); b=num(r['CRW_BAA'])
                if a is None or a not in range(8): continue # missing/land cells
                lat=num(r['latitude']); lon=num(r['longitude'])
                if lat is None or lon is None: continue
                if r['time'][:10] != day: raise ValueError('Unexpected observation date')
                rows.append([region,day,round(lat,5),round(lon,5),int(a),int(b) if b in range(8) else '',*[num(r[v]) for v in VARS[2:]],LABELS[int(a)],url])
            if not rows: raise ValueError('No valid ocean cells returned')
            return rows
        except Exception as e:
            last=e
            print(f'  {base}: {e}',flush=True)
            time.sleep(1)
    raise RuntimeError(f'Could not download {region} {day}: {last}')

def write_map_json(csv_path, json_path):
    date_index = {day: index for index, day in enumerate(MONTHS)}
    cells_by_region = {region: {} for region in REGIONS}
    with csv_path.open(newline='', encoding='utf-8') as source:
        for row in csv.DictReader(source):
            region = row['region']
            index = date_index.get(row['date'])
            if region not in cells_by_region or index is None:
                continue
            coordinate = (round(float(row['latitude']) * 1000), round(float(row['longitude']) * 1000))
            values = cells_by_region[region].setdefault(coordinate, [None] * len(MONTHS))
            values[index] = int(row['alert_7day_max'])

    regions = {}
    for region, cell_map in cells_by_region.items():
        cells = []
        summaries = []
        for coordinate, values in sorted(cell_map.items()):
            codes = ''.join(str(value) if value is not None else '.' for value in values)
            cells.append([coordinate[0], coordinate[1], codes])
        for index in range(len(MONTHS)):
            counts = Counter(values[index] for values in cell_map.values() if values[index] is not None)
            total = sum(counts.values())
            summaries.append({
                'totalCells': total,
                'alertCells': sum(count for code, count in counts.items() if code > 0),
                'maxAlert': max(counts, default=None),
            })
        regions[region] = {
            'bounds': list(REGIONS[region]),
            'cells': cells,
            'summaries': summaries,
        }

    payload = {
        'source': 'NOAA Coral Reef Watch 5-km gridded Bleaching Alert Area',
        'dates': MONTHS,
        'resolutionDegrees': 0.05,
        'labels': LABELS,
        'regions': regions,
    }
    with json_path.open('w', encoding='utf-8') as output:
        json.dump(payload, output, separators=(',', ':'))
        output.write('\n')
    return sum(len(region['cells']) for region in regions.values())


def gzip_file(source):
    target = source.with_name(source.name + '.gz')
    with source.open('rb') as uncompressed, target.open('wb') as raw_output:
        with gzip.GzipFile(filename='', mode='wb', fileobj=raw_output, mtime=0) as compressed:
            shutil.copyfileobj(uncompressed, compressed)


def main():
    out=Path(__file__).resolve().parent/'data'/'coral_heat_stress_map'; out.mkdir(parents=True, exist_ok=True)
    all_path=out/'all_regions.csv'
    failures=[]; total=0
    with all_path.open('w',newline='',encoding='utf-8') as combined:
        cw=csv.writer(combined); cw.writerow(FIELDS)
        for region in REGIONS:
            path=out/(region.lower().replace(' ','_')+'.csv')
            with path.open('w',newline='',encoding='utf-8') as f:
                w=csv.writer(f); w.writerow(FIELDS)
                for day in MONTHS:
                    try:
                        rows=fetch(region,day)
                        w.writerows(rows); cw.writerows(rows); total+=len(rows)
                        print(f'{region} {day}: {len(rows)} valid ocean cells',flush=True)
                    except Exception as e:
                        failures.append((region,day,str(e)))
                    time.sleep(.25)
    with (out/'download_failures.csv').open('w',newline='',encoding='utf-8') as f:
        w=csv.writer(f); w.writerow(['region','date','error']); w.writerows(failures)
    cell_count = write_map_json(all_path, out/'map_data.json')
    csv_paths = [all_path]
    csv_paths.extend(out/(region.lower().replace(' ','_')+'.csv') for region in REGIONS)
    for path in csv_paths:
        gzip_file(path)
    print(f'Finished: {total:,} rows; {len(failures)} failed snapshots. See {out.resolve()}')
    print(f'Wrote browser map data with {cell_count:,} unique grid cells.')
    print('Wrote compressed CSV copies for publication.')
    if failures: print('WARNING: dataset incomplete; see download_failures.csv.')

if __name__=='__main__': main()
