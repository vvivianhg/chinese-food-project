<!--
  Map page
  ==========================================================================
  Every title, heading, caption and description on the Map page (map.html). The longer explanations are in their own files in content/02-map/ is in this file.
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
Map · Tasting Through Literary China

<!-- ====================== LEFT PANEL (filters) ====================== -->

## kicker
<!-- Small capitals line at the top of the left panel -->
Interactive map

## title
<!-- Page title at the top of the left panel -->
Food and place

## count-line
<!-- Small text under the three counts in the left panel. The numbers change with the filters:
     {count-records} location–period records · {count-points} map points · {count-overseas} overseas
     and {count-unresolved} unresolved references matching the filters · {total-rows} all mapped rows ·
     {total-combos} all work–food–place combinations · {total-locations} all locations.
     Keep each {…} where you want that number. -->
There are 68 total map points, as some share coordinates. There are some unplotted coordinates, which are: Not plotted: {count-overseas} overseas and {count-unresolved} unresolved references match the filters ([listed below the map](#offmap)). All mapped data: {total-rows} rows, {total-combos} work–food–place, {total-locations} locations.

## filter-marker-style
<!-- Left panel, filter group title -->
Marker style

## filter-food-category
<!-- Left panel, filter group title -->
Food category

## filter-relationship
<!-- Left panel, filter group title -->
Relationship to place

## filter-food-work-genre
<!-- Left panel, filter group title -->
Food, work and genre

## filter-evidence
<!-- Left panel, filter group title -->
Evidence

## filter-locations
<!-- Left panel, filter group title -->
Locations

<!-- ====================== BELOW THE MAP (descriptions: content/02-map/all-references.md, places-without-coordinates.md, overseas-places.md, unresolved-places.md) ====================== -->

## references-heading
<!-- Heading of the table of references below the map -->
All references shown on the map

## offmap-heading
<!-- Heading of the section about places that are not on the map -->
Places without coordinates

## overseas-title
<!-- Title of the first fold-out list; {n-overseas} is the number of places -->
Overseas places ({n-overseas})

## unresolved-title
<!-- Title of the second fold-out list; {n-unresolved} is the number of places -->
Unresolved places ({n-unresolved})

<!-- ====================== RIGHT PANEL: OVERVIEW (shown when no marker is selected; its text is in content/02-map/map-overview.md and map-overview-note.md) ====================== -->

## overview-kicker
<!-- Small capitals line above the panel heading -->
Current selection

## overview-heading
<!-- Panel heading -->
Overview

## overview-by-dynasty
<!-- Subheading above the first table -->
By dynasty

## overview-by-category
<!-- Subheading above the second table -->
By food category

## overview-by-relationship
<!-- Subheading above the third table -->
By relationship

<!-- ====================== RIGHT PANEL: SELECTED LOCATION (shown after clicking a marker) ====================== -->

## selected-kicker
<!-- Small capitals line above the place name -->
Selected location

## shared-point-note
<!-- Note shown only when several historical names share one point -->
These names are different identifications that happen to use the same coordinates (for example a region represented by the seat of its capital). Each keeps its own precision and notes below.

## selected-note
<!-- Boxed note at the bottom of the panel -->
Reviews are AI-assisted and not human-verified.

<!-- ====================== MAP LEGEND (box on the map) ====================== -->

## legend-title
<!-- Title of the legend box -->
Legend

## legend-dynasty-note
<!-- Legend, with markers by dynasty -->
Slices show the dynasty mix at a point

## legend-category-note
<!-- Legend, with markers by food category -->
The icon is the most frequent category at the point; “+n” = further categories.

## legend-precise
<!-- Legend: plain marker -->
precise point: seat of the named prefecture or county

## legend-approx
<!-- Legend: approximate marker -->
approximate: region, province, island or mountain (representative point)

## legend-mixed
<!-- Legend: mixed marker -->
shared point with precise and approximate places

## legend-uncertain
<!-- Legend: marker needing verification -->
needs verification (shown only if included)
