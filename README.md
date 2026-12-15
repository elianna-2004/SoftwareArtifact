# When Reefs Turn White

An interactive coral reef heat-stress experiment set in a deep-ocean scene.
Adjust temperature above the usual summertime maximum and exposure duration
to see an illustrative coral-bleaching response. Hover over, tap, or
keyboard-focus a coral to see how its tissue and symbiotic algae respond to the
current scenario.

# Team Members: Elianna Nahandast, Eric Villanueva

## Visualization brief

**Problem.** Readers may know that rising ocean temperatures threaten coral
reefs, but it is difficult to connect an abstract warming trend to changes in
heat stress, bleaching risk, and reef impacts over time and across locations.

**Audience.** The page is designed for high-school and undergraduate students,
educators, coastal-community visitors, and general readers who do not need
specialized oceanography knowledge.

**Goal.** Help the audience understand one central question: how does sustained
heat accumulate over time, and how can those changes appear across three distant
reef regions? The experience pairs an adjustable illustrative coral scenario
with 18 months of NOAA gridded observations, clear alert legends, linked
details, and practical consequences and responses.

**Guided flow.** Visitors first adjust temperature and exposure duration and
inspect a coral, then compare regional NOAA alerts by month and cell. They next
explore effects across reef conditions, compare bleaching stressors, and build
a mix of possible responses. Inline prompts and “Next” links reveal each step
without requiring a tutorial or changing the page's exploratory controls.

**Scope.** The project is ambitious but achievable: one interactive scenario,
one shared world map with regional detail views, one 18-month time slider,
cell-level details, and two concise explanatory sections. The implementation
uses a static HTML/CSS/JavaScript page and a compact, bundled data file, so it
can run without a server-side service or API key.

## Scenario model

- Heat stress accumulates when the temperature anomaly is at least 1 °C:
  `DHW = temperature anomaly × exposure weeks`.
- Coral whitening is illustrated as `min(1, DHW / 8)`.
- The tooltip's algae-retention indicator follows the same illustrative
  whitening scale; it is not a measured biological response.
- This simplified, constant-temperature scenario is for exploration only; it
  is not a forecast or a measurement of actual bleaching.
- The expandable NOAA alert/DHW scale summarizes typical risk bands. NOAA
  alerts also depend on HotSpot values, and mortality risks are not guaranteed
  outcomes. At 20+ DHW the scene automatically turns brown to illustrate
  Alert Level 5's near-complete mortality risk; this is not a prediction that
  every coral has died.

The threshold and illustrative whitening scale are based on the hypothetical
heat-exposure example in `data/coral_reef_bleaching_data.xlsx`.

- [NOAA Northern Great Barrier Reef source data](https://www.coralreefwatch.noaa.gov/product/vs/data/gbr_northern.txt)
- [NOAA Coral Reef Watch methodology](https://coralreefwatch.noaa.gov/product/vs/description.php)

## Global reef map

The map uses NOAA Coral Reef Watch's 5-km gridded alert data for the Florida
Keys, Main Hawaiian Islands, and Northern Great Barrier Reef. Run
`python download_coral_heat_stress_map.py` to download monthly snapshots and
write the compact browser dataset to
`data/coral_heat_stress_map/map_data.json`. The slider changes the cell-level
alert colors and regional summaries directly on the same world map over time.
The map can be reset to the global view or moderately zoomed to one of the
three regions; hovering or tapping a sampled cell shows its alert level and
recent monthly history. The global view also has large region pins; hovering a
pin shows the regional summary, and clicking it opens that region's map view.
All views keep
the discrete cell colors and rectangular download extents; these extents are
not reef boundaries. Unsampled areas remain transparent and are distinguished
from “No Stress” cells in the legend. Coordinate ticks show longitude and
latitude in both global and regional views. NOAA Levels 4 and 5 share the
“Alert 3+” display color.

Country outlines are provided by the public-domain Natural Earth 1:110m
dataset in `data/world-countries.svg`. Serve the project through a local web
server so the browser can load its data files (for example,
`python3 -m http.server 8000` from `Assignment3/SoftwareArtifact`, then open
`http://localhost:8000`). The browser map uses the included JSON and does not
need an API key or a live NOAA connection; the downloader requires internet
access. Beneath the map, the reef
condition explorer provides a conceptual illustration of possible habitat,
coastal-protection, and community effects; it is not a local impact forecast.

## Bleaching causes and responses

After the reef-impact comparison, the cause explorer lets visitors select
ocean heat, intense sunlight, or runoff/pollution to compare their roles.
Sustained ocean heat is described as the leading driver of mass bleaching;
sunlight may amplify heat stress, while water-quality pressures can harm
nearshore corals and impede recovery. The bleaching sequence explains that a
bleached coral is stressed, not necessarily dead.

The response builder lets visitors mix and match six actions: emissions
reduction, watershed water-quality management, natural runoff buffers,
reef-habitat protection, monitoring and preparedness, and science-guided
restoration. Its progress indicator tracks coverage of the three core scales
(global, watershed, and reef), not the number of cards selected: one action at
each scale forms a broad mix, while the other cards are optional alternatives.
The live summary describes the selected scales, not a scientific effectiveness
score or a prediction. Local protections do not replace the need to address
warming, and restoration is site-specific.

The sections cite [NOAA's coral bleaching overview](https://oceanservice.noaa.gov/facts/coral_bleach.html),
[EPA's reef threats](https://www.epa.gov/coral-reefs/threats-coral-reefs),
[NOAA's changing ocean conditions](https://coralreef.noaa.gov/topics/changing-ocean-conditions),
[NOAA's land-based pollution guidance](https://coralreef.noaa.gov/topics/lbsp),
[NOAA's restoration overview](https://coralreef.noaa.gov/topics/coral-restoration),
and [EPA's protective actions](https://www.epa.gov/coral-reefs/what-you-can-do-help-protect-coral-reefs).

## Deployment

The public site is deployed from this repository with GitHub Actions and
GitHub Pages: <https://elianna-2004.github.io/SoftwareArtifact/>. Commits to
`main` publish the static page and its required CSS, JavaScript, and bundled
data. The deployment workflow checks JavaScript and Python syntax, validates
the bundled JSON and compressed CSV files, and excludes regenerated,
uncompressed CSV exports from the Pages artifact.

To publish a change, push it to `main` and check the **Actions** tab for the
“Deploy static site to GitHub Pages” workflow. The source and regenerable
datasets remain available in the repository; the website itself uses
`map_data.json` and does not require the CSV downloads or a live NOAA API.

## Dataset description

### Source

The map observations are from **NOAA Coral Reef Watch's 5-km gridded
Bleaching Alert Area** (`NOAA_DHW`) dataset, downloaded through NOAA's ERDDAP
service. The project samples 18 monthly snapshots from **July 2023 through
December 2024** in three approximately rectangular download extents: Florida
Keys, Main Hawaiian Islands, and Northern Great Barrier Reef. The rectangular
extents are analysis areas, not reef boundaries.

The source values include a 7-day maximum bleaching-alert code, daily alert
code, degree heating weeks (DHW), HotSpot temperature, sea-surface
temperature, and sea-surface temperature anomaly. The page uses the 7-day
maximum alert code for color and the date-series of that code for hover
details. NOAA's alert methodology is linked in the map interface.

### Transformations

`download_coral_heat_stress_map.py` requests each region for the first day of
each month at a 0.05-degree grid spacing (approximately 5 km). It:

- removes land or missing cells for which the 7-day alert code is not an
  integer from 0 through 7;
- keeps the regional and coordinate fields plus the six numeric/alert fields;
- writes one regional CSV for each region and combines them into
  `all_regions.csv`, then creates compressed `.csv.gz` copies for distribution;
- groups cells by `(region, latitude, longitude)` and compacts the 18 monthly
  7-day alert codes into a browser-friendly string for
  `map_data.json`;
- uses `.` for a month with no valid observation for that cell;
- combines NOAA alert levels 4 and 5 into the page's “Alert 3+” display
  category.

The web page decodes each compact alert-code string by month index. It performs
no interpolation or reef-boundary inference. It also does not fill unsampled
areas; coordinate axes locate the global and regional views.

### Size

The final regional and combined CSV files contain **338,616 observation rows**
across the three regions:

| Regional file | Rows |
|---|---:|
| [florida_keys.csv.gz](data/coral_heat_stress_map/florida_keys.csv.gz) | 17,100 |
| [main_hawaiian_islands.csv.gz](data/coral_heat_stress_map/main_hawaiian_islands.csv.gz) | 147,780 |
| [northern_great_barrier_reef.csv.gz](data/coral_heat_stress_map/northern_great_barrier_reef.csv.gz) | 173,736 |
| [all_regions.csv.gz](data/coral_heat_stress_map/all_regions.csv.gz) (combined) | 338,616 |

These are gzip-compressed CSV files; use `gzip -dk filename.csv.gz` to unpack
one. The downloader also leaves the uncompressed CSV exports locally; those
large generated copies are ignored by Git.

The compact JSON contains **18 months** and **18,812 unique sampled grid cells**
(950 Florida Keys, 8,210 Hawaiian Islands, and 9,652 Northern Great Barrier
Reef cells). The JSON is
`data/coral_heat_stress_map/map_data.json`.

The separate
`data/coral_reef_bleaching_multiregion.json` file summarizes the same
three-region context for 18 monthly observations (54 region-month entries). It
is paired with `coral_reef_bleaching_data.xlsx` and
`coral_reef_bleaching_multiregion.xlsx`, which inform and document the
illustrative scenario. These files provide context rather than replacing the
NOAA gridded map dataset.

### Regional CSV schema

Each regional CSV and `all_regions.csv` has these columns:

`region, date, latitude, longitude, alert_7day_max, alert_daily,
degree_heating_weeks, hotspot_c, sst_c, sst_anomaly_c, alert_7day_label,
source_url`

- `region`: text region name
- `date`: ISO-style monthly snapshot date
- `latitude`, `longitude`: decimal degrees
- `alert_7day_max`: integer NOAA alert code, 0–7
- `alert_daily`: integer daily NOAA alert code, or blank
- `degree_heating_weeks`: accumulated °C-weeks
- `hotspot_c`, `sst_c`, `sst_anomaly_c`: Celsius temperature fields
- `alert_7day_label`: text NOAA alert label
- `source_url`: ERDDAP request URL used for the row

The compact JSON schema is:

```text
{
  source: string,
  dates: string[],
  resolutionDegrees: number,
  labels: string[],
  regions: {
    [regionName]: {
      bounds: [north, south, west, east],
      cells: [[latitudeMilliDegrees, longitudeMilliDegrees, alertCodeString]],
      summaries: [{ totalCells, alertCells, maxAlert }, ...]
    }
  }
}
```

### Sample observations

The examples show the observation fields except the repetitive `source_url`
field, which is included in the CSV exports.

```text
Florida Keys,2023-07-01,25.525,-82.125,1,1,0.0,0.79,30.72,1.76,Bleaching Watch
Northern Great Barrier Reef,2023-07-01,-10.675,142.025,0,0,0.0,-2.77,26.42,0.97,No Stress
Main Hawaiian Islands,2023-07-01,22.525,-160.325,0,0,0.0,-1.1,25.78,0.09,No Stress
```

A compact JSON cell also stores one alert code per month, for example:

```json
[24375, -82125, "134100000001123100"]
```

Here, `24375` and `-82125` are latitude and longitude multiplied by 1,000;
each character in the final string is the NOAA alert code for the corresponding
month in `dates`. The final position is December 2024.

### Why it is appropriate

The data are spatially and temporally sufficient for this project's stated
problem: visualizing regional coral heat stress, exploring monthly change, and
connecting accumulated heat stress to a bleaching-risk scenario. Three
geographically distinct regions provide cross-location comparisons, 18 monthly
snapshots provide temporal variation, and the 5-km grid provides enough local
sampling for cell-by-cell hover values and regional summaries. It is
observational NOAA data, but it is used here for education and exploration,
not as a local reef forecast or a measured mortality outcome.
