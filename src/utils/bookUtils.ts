export const fetchWikipediaContent = async (bookTitle: string, description: string) => {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(bookTitle + " novel")}&utf8=&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    
    if (searchData.query && searchData.query.search && searchData.query.search.length > 0) {
      const pageTitle = searchData.query.search[0].title;
      const contentUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(pageTitle)}&format=json&origin=*`;
      const contentRes = await fetch(contentUrl);
      const contentData = await contentRes.json();
      
      const pages = contentData.query.pages;
      const pageId = Object.keys(pages)[0];
      if (pageId !== "-1" && pages[pageId].extract) {
        let text = pages[pageId].extract;
        text = text.replace(/===(.*?)===/g, "### $1");
        text = text.replace(/==(.*?)==/g, "## $1");
        text = text.trim();
        if (text.length > 500) {
          return `# ${pageTitle}\n\n${text}`;
        }
      }
    }
  } catch (e) {
    console.error("Wikipedia fetch failed", e);
  }
  return `# ${bookTitle}\n\n${description || "No extensive content could be automatically retrieved for this book. Enjoy adding and organizing your library!"}`;
};
