<!--
  Sources page
  ==========================================================================
  Every title, heading, caption and description on the Sources page (sources.html). Your bibliography and AI statement are in content/08-bibliography/ and content/09-ai-disclosure/ is in this file.
  Edit the text under each "## name" line, save, and refresh the page.

  - Do not change or delete the "## name" lines: they tell the website where each
    text goes. The comment line under each one (starting with "<!--") says
    where the text appears and is never shown.
  - Headings, labels and buttons are one line. Descriptions can be longer; a blank
    line starts a new paragraph.
  - {something} in curly brackets is a number or list the website fills in
    itself (for example {n-works}). Keep it where you want the number to appear.
  - Leaving an entry empty hides that text. Deleting an entry (with its "## name"
    line) brings back the original wording.
  - Formatting: *italic* · **bold** · `code` · [link text](https://…)
    · in lists, "- " starts a bullet. Write subheadings with ### (never ##).
-->

<!-- ====================== BROWSER TAB ====================== -->

## tab-title
<!-- Title shown on the browser tab -->
Sources · Tasting Through Literary China

<!-- ====================== TOP OF PAGE ====================== -->

## kicker
<!-- Small capitals line above the page title -->
Sources & data

## title
<!-- Page title -->
Sources, Downloads, & Works Cited

<!-- ====================== PRIMARY TEXTS ====================== -->

## primary-heading
<!-- Section heading -->
Primary texts

## primary-description
<!-- Grey text above the table of primary texts -->
I have listed all digital texts used in my corpus below, including edition and access information from the corpus metadata.

<!-- ====================== ENGLISH TITLES AND FOOD GLOSSES ====================== -->

## translations-heading
<!-- Section heading -->
English titles and food glosses

## translations-description
<!-- Grey text under the section heading -->

## titles-subheading
<!-- Subheading -->
English titles

## titles-description
<!-- Small text above the table of English titles. Left empty on purpose, so it is hidden. To bring it back, put this line under the comment: {title-count}. Throughout the site, *titles in italics* are the titles of published English translations or established English titles (source given below); [titles in square brackets] are descriptive translations made for this project with AI assistance and are not published titles. The corpus metadata keeps its own English titles; where they differ, the table shows them as “literal”. -->


## glosses-subheading
<!-- Subheading -->
Food terms

## glosses-description
<!-- Small text about the food glosses; {gloss-count} is filled in from the data -->
Each counted food term has a short English gloss for orientation but is not a translation of any passage! Glosses come from [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) (first usable sense; © MDBG and contributors, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). If CC-CEDICT has no entry or does not give a modern or related sense, I used AI for translation assistance.  The English food and place names on the map also come from the AI-assisted tagging review of each passage. Glosses: `translations/food_glosses.csv` (CC BY-SA 4.0, as derived from CC-CEDICT); titles: `translations/english_titles.csv`.

<!-- ====================== GEOGRAPHIC DATA ====================== -->

## geo-heading
<!-- Section heading -->
Geographic data

## geo-list
<!-- Bulleted list; {wd-items} is the list of Wikidata places, filled in from the data -->
- CHGIS – China Historical GIS. Temporal Gazetteer (TGAZ). Harvard University and Fudan University. Licence CC BY-NC 4.0. https://chgis.hudci.org/tgaz/. Each mapped place links to its CHGIS record.
- Wikidata, coordinate property P625, for mountains and islands that CHGIS does not cover: {wd-items}. Licence CC0. https://www.wikidata.org/.
- Default base map: [Natural Earth](https://www.naturalearthdata.com/) 1:50m land, lakes, rivers and boundary lines (public domain), bundled with the site. Optional layers: Esri World Shaded Relief tiles and © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

<!-- ====================== SOFTWARE ====================== -->

## software-heading
<!-- Section heading -->
Software

## software-list
<!-- Bulleted list -->
- [Leaflet](https://leafletjs.com/) 1.9.4 (BSD 2-Clause licence; see `vendor/leaflet/LICENSE`).
- [Plotly](https://plotly.com/python/): figures made with plotly.py and pandas (`scripts/make_plotly_figures.py`), drawn with plotly.js 4.1.1, basic bundle (MIT licence; see `vendor/plotly/LICENSE`).
- Fonts: Times New Roman (headings) and Arial (text, tables and charts), from the reader's system; Chinese characters use the system's Chinese fonts, or Noto Sans TC and Noto Serif TC served by Google Fonts (SIL Open Font License). Paper figures: Arial with Arial Unicode MS for Chinese.

<!-- ====================== SECONDARY SOURCES (your text: content/08-bibliography/bibliography.md) ====================== -->

## secondary-heading
<!-- Section heading -->
Secondary sources

<!-- ====================== AI ASSISTANCE (your text: content/09-ai-disclosure/ai-use.md) ====================== -->

## ai-heading
<!-- Section heading -->
AI assistance

<!-- ====================== DOWNLOADS ====================== -->

## data-heading
<!-- Section heading -->
Download my data

## data-description
<!-- Grey text above the list of files -->
Below, I have listed all the files behind this website (CSV, UTF-8; GeoJSON). 

<!-- ====================== DOWNLOADS: DESCRIPTION OF EACH FILE (right-hand column of the list) ====================== -->

## dl-map-data-v3-csv
<!-- Description of the file map_data_v3.csv -->
Includes map-ready food–place references with coordinates

## dl-map-data-v3-geojson
<!-- Description of the file map_data_v3.geojson -->
Includes map-ready food–place references with coordinates, but as GeoJSON points

## dl-map-data-uncertain-v3-csv
<!-- Description of the file map_data_uncertain_v3.csv -->
Includes geocoded references that still need verification

## dl-map-data-overseas-v3-csv
<!-- Description of the file map_data_overseas_v3.csv -->
Includes overseas places (no coordinates)

## dl-map-data-unresolved-v3-csv
<!-- Description of the file map_data_unresolved_v3.csv -->
Includes unresolved places (no coordinates)

## dl-geocoded-locations-v3-csv
<!-- Description of the file geocoded_locations_v3.csv -->
Includes all mapped locations with coordinates, sources, associated works and foods, and reference counts

## dl-map-candidates-reviewed-v3-csv
<!-- Description of the file map_candidates_reviewed_v3.csv -->
Includes all reviewed food–place references

## dl-stats-by-work-v3-csv
<!-- Description of the file stats_by_work_v3.csv -->
Includes food reference statistics by work

## dl-stats-by-dynasty-v3-csv
<!-- Description of the file stats_by_dynasty_v3.csv -->
Includes food reference statistics by dynasty 

## dl-sensitivity-dynasty-v3-csv
<!-- Description of the file sensitivity_dynasty_v3.csv -->
Includes dynasty rates under alternative selections of works

## dl-stats-by-genre-and-dynasty-v3-csv
<!-- Description of the file stats_by_genre_and_dynasty_v3.csv -->
Includes food reference statistics by genre and dynasty

## dl-stats-by-category-and-dynasty-v3-csv
<!-- Description of the file stats_by_category_and_dynasty_v3.csv -->
Includes food reference statistics by food category and dynasty

## dl-stats-by-food-item-v3-csv
<!-- Description of the file stats_by_food_item_v3.csv -->
Includes each food term by dynasty and work

## dl-metadata-csv
<!-- Description of the file metadata.csv -->
Corpus metadata
