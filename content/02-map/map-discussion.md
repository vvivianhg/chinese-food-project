<!--
  PLACEHOLDER: Your discussion of the map, or guidance on how to read it.
  Appears on: Map page, below the map.

  Write your text BELOW this comment block. Text inside a comment block
  (between the opening and closing comment markers) is never shown.
  While this file is empty, the local preview shows a "Your text" box here and the
  published site hides the section.

  Formatting (Markdown): a blank line starts a new paragraph · *italic* · **bold** ·
  [link text](https://…) · "- " starts a bullet · "> " starts a quotation ·
  "### " starts a subheading. Chinese characters can be typed directly.
  Citations: write them in the text, e.g. (Surname Year, page), and add the full
  entry to content/08-bibliography/bibliography.md.
-->

This map displays the geographic locations foods were strongly associated with in each of the works from the corpus. Following a food-term extraction process, in order to identify associations between food and geography, I used Python to identify passages that contained both dictionary entries and geographic names. Based on the proximity of these food terms to geographic names and whether geographic names were embedded within food names, such as Jinhua wine, I then classified each instance as a strong or weak candidate association. Because textual proximity alone does not necessarily indicate a significant relationship, I also used an AI model (Claude) to conduct a contextual review of 308 strong candidates and classify the relationship between the food and geographic location, forming categories of shared origin and production, regional specialty, trade and distribution, and place of consumption. I then converted geographic place names into coordinates for this interactive map using the China Historical GIS Temporal Gazetteer and Wikidata. (See also in [*Methodology*](methodology.html))

You can filter the map by dynasty using the buttons at the top of the page. You can also filter the map by literary work, specific food names, genre, and more using the dropdown menus. Have fun exploring!
