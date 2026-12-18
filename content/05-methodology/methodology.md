<!--
  PLACEHOLDER: Your methodology essay.
  Appears on: Methodology page, below the title (one continuous essay).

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

	My research project’s analysis relies on a corpus that contains 23 works from the Tang, Song, Yuan, Ming, and Qing Dynasties and culminates in approximately 3.12 million Chinese characters. I chose texts with diverse literary genres, with works ranging from culinary treatises, agricultural manuals, and regional records to poetry, fiction, and accounts of urban life, ultimately forming seven broad literary genre groups. These texts come from Wikisource and the Chinese Poetry GitHub repository, and are publicly accessible, machine-readable texts. By examining texts beyond those explicitly about food, such as culinary manuals that may provide insight into significant ingredients, preparation methods, and common dietary practices, my project will also be able to examine the symbolic, social, and cultural functions of food through works such as fiction and poetry, and explore the extent to which literary genre shapes how food is represented.  

	My corpus had originally comprised only ten works, but I expanded the number of texts to improve diversity and broaden historical and genre coverage. Furthermore, in my original corpus, characters from the Ming and Qing dynasty works accounted for approximately 87 percent of the corpus. Following the expansion of my corpus, Ming and Qing dynasty works made up approximately 69 percent. It was quite difficult to curate a corpus with perfectly balanced representation across each dynasty, as literary works vary across dynasties in multiple dimensions, including length, digitization quality, and availability, and some works were composed during dynastic transitions, making their classification more ambiguous than others. However, considering the overrepresentation of Ming and Qing dynasty works and the variance in length across my works, I decided to normalize food references in the rest of my analysis, which would ensure that differences in frequency across literary works, genres, and dynasties are not solely dependent on differences in length. My normalization formula is listed below:

$$
\text{Normalized Frequency} =
\frac{\text{Number of times food X appeared in text}}
{\text{Number of characters in text}}
\times 10,000
\tag{1}
$$

	Following the collection of my primary texts, I used Python and regular expressions to first identify navigation patterns and digital metadata. Then, I removed navigation elements, duplicated sections, overlapping downloads, and non-literary material, though I ensured historical context and intentional textual repetitions were preserved. Then, to identify and retrieve food-related words and phrases from the text, I employed a hybrid method that combined both dictionary-based and AI-tagging extraction methods. 
  
  I first constructed a dictionary of 201 food-related terms, which my code relied on to scan the works in my corpus for occurrences of food and extract a food’s surrounding context. I also grouped these terms into categories. Because many food characters also appear in non-food words, such as 如果 (*if*), which contains 果 (*fruit*), I also included a list of words to exclude during my code’s scan. Then, I used an AI model to read my literary passages, identify food-related words and phrases, and label them based on the food’s meaning and context. However, these labels were not independently human-verified, as I primarily wanted to use this method to refine my dictionary rather than to assess the accuracy of the two different methods. To do so, I randomly selected twenty passages, two from each of the ten works in my initial corpus, and applied both my dictionary-based and AI-tagging extraction methods. My dictionary-based search found 345 words or phrases in the passages that matched an entry in my dictionary, while my AI model identified 357 food-related words and phrases. From this comparison, I was able to identify food vocabulary missing from my dictionary, potentially incorrect food matches, and incomplete food expressions. I then refined my dictionary using these findings, expanding it from 219 to 549 entries. After expanding my corpus, I again performed this process with 39 additional randomly selected passages, extending my dictionary even further to 674 entries, which include 533 food terms and 110 exclusions for non-food words. 
  
  Furthermore, I assigned each term in my dictionary to one of thirteen categories based on what kind of food it is and the role it may play in a meal, with AI assistance. These categories include ‘Grains & Legumes,’ ‘Vegetables & Fungi,’ ‘Fruit & Nuts,’ ‘Meat, Poultry, & Eggs,’ ‘Fish & Seafood,’ ‘Dairy,’ ‘Seasonings & Condiments,’ ‘Prepared Dishes,’ and ‘Beverages,’ which are divided further into subcategories such as tea and alcohol, as well as an ‘Other Foods’ category for foods that do not fit in any of the other categories, such as bee larvae. There were also three categories made for terms that do not name a specific food, such as general eating and banquet words, food establishments, and medicinal and herbal terms, which still appear on my map though are not included in my frequency graphs.
  
  Following my extraction process, in order to identify associations between food and geography, I used Python to identify passages that contained both dictionary entries and geographic names. Based on the proximity of these food terms to geographic names and whether geographic names were embedded within food names, such as Jinhua wine, I then classified each instance as a strong or weak candidate association. Because textual proximity alone does not necessarily indicate a significant relationship, I also used an AI model to conduct a contextual review of 308 strong candidates and classify the relationship between the food and geographic location, forming categories of shared origin and production, regional specialty, trade and distribution, and place of consumption. I then converted geographic place names into coordinates for my interactive map using the China Historical GIS Temporal Gazetteer and Wikidata. 
  
  I used Python for data processing and analysis, Pandas for organizing and aggregating datasets, regular expressions for text processing, Plotly and Matplotlib for statistical visualizations, and Leaflet for interactive geographic visualization. ChatGPT was used to assist in my literature search, which was also independently verified by me to ensure they exist, and for prompt engineering; Claude was used to generate the code behind my website and data analysis. Claude also assisted in creating my food-term dictionary and completing English translations of Chinese texts.
