const KNOWN_ISBN_COVERS = {
  '9780132350884': 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
  '9780262033848': 'https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg',
  '9780735211292': 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
  '9780131103627': 'https://covers.openlibrary.org/b/isbn/9780131103627-L.jpg',
  '9780062316097': 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
  '9780143452126': 'https://covers.openlibrary.org/b/isbn/9780143452126-L.jpg',
  '9780078022159': 'https://covers.openlibrary.org/b/isbn/9780078022159-L.jpg',
  '9781718502703': 'https://covers.openlibrary.org/b/isbn/9781718502703-L.jpg'
};

const PHOTOS = {
  cleanCodeDesk: 'https://images.unsplash.com/photo-1672309558498-cfcc89afff25?auto=format&fit=crop&q=80&w=700',
  pythonBook: 'https://images.unsplash.com/photo-1573496528681-9b0f4fb0c660?auto=format&fit=crop&q=80&w=700',
  csDiagrams: 'https://images.unsplash.com/photo-1642952469120-eed4b65104be?auto=format&fit=crop&q=80&w=700',
  compShelf: 'https://images.unsplash.com/photo-1732304719975-1205d9a1c113?auto=format&fit=crop&q=80&w=700',
  mathPhysics: 'https://images.unsplash.com/photo-1754304342359-be5a8901e198?auto=format&fit=crop&q=80&w=700',
  chemistry: 'https://images.unsplash.com/photo-1758876569703-ea9b21463691?auto=format&fit=crop&q=80&w=700',
  engineeringCalc: 'https://images.unsplash.com/photo-1761546571631-a4d61b55cd2f?auto=format&fit=crop&q=80&w=700',
  textbookStacks: 'https://images.unsplash.com/photo-1732304722020-be33345c00c3?auto=format&fit=crop&q=80&w=700',
  usedBooksTable: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=700',
  studyTable: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&q=80&w=700',
  wornPaperbacks: 'https://images.unsplash.com/photo-1532543307581-8b01a7ff954f?auto=format&fit=crop&q=80&w=700',
  classicShelf: 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?auto=format&fit=crop&q=80&w=700'
};

function selectDefaultBookImage({ title = '', category = '', ISBN = '' } = {}) {
  const cleanIsbn = String(ISBN || '').replace(/[^0-9Xx]/g, '');
  if (cleanIsbn && KNOWN_ISBN_COVERS[cleanIsbn]) {
    return KNOWN_ISBN_COVERS[cleanIsbn];
  }

  const text = `${title} ${category}`.toLowerCase();
  if (text.includes('python')) return PHOTOS.pythonBook;
  if (text.includes('java') || text.includes('clean code') || text.includes('c++') || text.includes('programming')) {
    return PHOTOS.cleanCodeDesk;
  }
  if (text.includes('algorithm') || text.includes('data structure') || text.includes('database')) {
    return PHOTOS.csDiagrams;
  }
  if (text.includes('chemistry')) return PHOTOS.chemistry;
  if (text.includes('physics') || text.includes('math') || text.includes('calculus')) {
    return PHOTOS.mathPhysics;
  }
  if (text.includes('engineering') || text.includes('electronic') || text.includes('mechanical')) {
    return PHOTOS.engineeringCalc;
  }
  if (text.includes('exam') || text.includes('gate') || text.includes('cat') || text.includes('upsc')) {
    return PHOTOS.textbookStacks;
  }
  if (text.includes('fiction') || text.includes('literature') || text.includes('sapiens')) {
    return PHOTOS.classicShelf;
  }
  if (text.includes('habit') || text.includes('money') || text.includes('self')) {
    return PHOTOS.wornPaperbacks;
  }
  if (text.includes('computer')) return PHOTOS.compShelf;
  return PHOTOS.studyTable;
}

module.exports = {
  selectDefaultBookImage,
  PHOTOS
};

