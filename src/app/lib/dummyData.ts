// lib/dummyData.ts - Dummy Book Data
export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  description: string;
  isbn?: string;
  publishedYear?: number;
  category?: string;
  fileUrl: string;
  fileType: 'pdf' | 'epub' | 'txt' | 'image';
}

export const dummyBooks: Book[] = [
  {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop',
    description: 'The Great Gatsby is a 1925 novel by American writer F. Scott Fitzgerald. Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway\'s interactions with mysterious millionaire Jay Gatsby and Gatsby\'s obsession to reunite with his former lover, Daisy Buchanan.',
    isbn: '978-0-7432-7356-5',
    publishedYear: 1925,
    category: 'Classic Fiction',
    fileUrl: 'https://www.gutenberg.org/files/64317/64317-h/64317-h.htm',
    fileType: 'txt'
  },
  {
    id: '2',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
    description: 'Pride and Prejudice is an 1813 novel of manners written by Jane Austen. The novel follows the character development of Elizabeth Bennet, the dynamic protagonist who learns about the repercussions of hasty judgments and comes to appreciate the difference between superficial goodness and actual goodness.',
    isbn: '978-0-14-143951-8',
    publishedYear: 1813,
    category: 'Romance',
    fileUrl: 'https://www.gutenberg.org/files/1342/1342-h/1342-h.htm',
    fileType: 'txt'
  },
  {
    id: '3',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop',
    description: 'To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee\'s observations of her family, her neighbors and an event that occurred near her hometown.',
    isbn: '978-0-06-112008-4',
    publishedYear: 1960,
    category: 'Classic Fiction',
    fileUrl: 'https://www.adobe.com/support/products/enterprise/knowledgecenter/media/c4611_sample_explain.pdf',
    fileType: 'pdf'
  },
  {
    id: '4',
    title: '1984',
    author: 'George Orwell',
    coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=600&fit=crop',
    description: 'Nineteen Eighty-Four is a dystopian social science fiction novel and cautionary tale, written by George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell\'s ninth and final book completed in his lifetime.',
    isbn: '978-0-452-28423-4',
    publishedYear: 1949,
    category: 'Science Fiction',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileType: 'pdf'
  },
  {
    id: '5',
    title: 'Moby Dick',
    author: 'Herman Melville',
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop',
    description: 'Moby-Dick; or, The Whale is an 1851 novel by American writer Herman Melville. The book is the sailor Ishmael\'s narrative of the obsessive quest of Ahab, captain of the whaling ship Pequod, for revenge on Moby Dick, the giant white sperm whale that on the ship\'s previous voyage bit off Ahab\'s leg at the knee.',
    isbn: '978-0-14-243724-7',
    publishedYear: 1851,
    category: 'Adventure',
    fileUrl: 'https://www.gutenberg.org/files/2701/2701-h/2701-h.htm',
    fileType: 'txt'
  },
  {
    id: '6',
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400&h=600&fit=crop',
    description: 'The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults, but is often read by adolescents for its themes of angst and alienation, and as a critique on superficiality in society.',
    isbn: '978-0-316-76948-0',
    publishedYear: 1951,
    category: 'Coming of Age',
    fileUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=1200&fit=crop',
    fileType: 'image'
  },
  {
    id: '7',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    coverImage: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=400&h=600&fit=crop',
    description: 'The Hobbit, or There and Back Again is a children\'s fantasy novel by English author J. R. R. Tolkien. It was published on 21 September 1937 to wide critical acclaim, being nominated for the Carnegie Medal and awarded a prize from the New York Herald Tribune for best juvenile fiction.',
    isbn: '978-0-547-92822-7',
    publishedYear: 1937,
    category: 'Fantasy',
    fileUrl: 'https://standardebooks.org/ebooks/j-r-r-tolkien/the-hobbit',
    fileType: 'epub'
  },
  {
    id: '8',
    title: 'Harry Potter and the Philosopher\'s Stone',
    author: 'J.K. Rowling',
    coverImage: 'https://images.unsplash.com/photo-1618944847828-82e943c3bdb7?w=400&h=600&fit=crop',
    description: 'Harry Potter and the Philosopher\'s Stone is a fantasy novel written by British author J. K. Rowling. The first novel in the Harry Potter series, it follows Harry Potter, a young wizard who discovers his magical heritage on his eleventh birthday.',
    isbn: '978-0-439-70818-8',
    publishedYear: 1997,
    category: 'Fantasy',
    fileUrl: 'https://www.adobe.com/support/products/enterprise/knowledgecenter/media/c4611_sample_explain.pdf',
    fileType: 'pdf'
  },
  {
    id: '9',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop',
    description: 'The Great Gatsby is a 1925 novel by American writer F. Scott Fitzgerald. Set in the Jazz Age on Long Island, the novel depicts narrator Nick Carraway\'s interactions with mysterious millionaire Jay Gatsby and Gatsby\'s obsession to reunite with his former lover, Daisy Buchanan.',
    isbn: '978-0-7432-7356-5',
    publishedYear: 1925,
    category: 'Classic Fiction',
    fileUrl: 'https://www.gutenberg.org/files/64317/64317-h/64317-h.htm',
    fileType: 'txt'
  },
  {
    id: '10',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
    description: 'Pride and Prejudice is an 1813 novel of manners written by Jane Austen. The novel follows the character development of Elizabeth Bennet, the dynamic protagonist who learns about the repercussions of hasty judgments and comes to appreciate the difference between superficial goodness and actual goodness.',
    isbn: '978-0-14-143951-8',
    publishedYear: 1813,
    category: 'Romance',
    fileUrl: 'https://www.gutenberg.org/files/1342/1342-h/1342-h.htm',
    fileType: 'txt'
  },
  {
    id: '11',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop',
    description: 'To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee\'s observations of her family, her neighbors and an event that occurred near her hometown.',
    isbn: '978-0-06-112008-4',
    publishedYear: 1960,
    category: 'Classic Fiction',
    fileUrl: 'https://www.adobe.com/support/products/enterprise/knowledgecenter/media/c4611_sample_explain.pdf',
    fileType: 'pdf'
  },
  {
    id: '12',
    title: '1984',
    author: 'George Orwell',
    coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=600&fit=crop',
    description: 'Nineteen Eighty-Four is a dystopian social science fiction novel and cautionary tale, written by George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell\'s ninth and final book completed in his lifetime.',
    isbn: '978-0-452-28423-4',
    publishedYear: 1949,
    category: 'Science Fiction',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileType: 'pdf'
  },
  {
    id: '13',
    title: 'Moby Dick',
    author: 'Herman Melville',
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop',
    description: 'Moby-Dick; or, The Whale is an 1851 novel by American writer Herman Melville. The book is the sailor Ishmael\'s narrative of the obsessive quest of Ahab, captain of the whaling ship Pequod, for revenge on Moby Dick, the giant white sperm whale that on the ship\'s previous voyage bit off Ahab\'s leg at the knee.',
    isbn: '978-0-14-243724-7',
    publishedYear: 1851,
    category: 'Adventure',
    fileUrl: 'https://www.gutenberg.org/files/2701/2701-h/2701-h.htm',
    fileType: 'txt'
  },
  {
    id: '14',
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400&h=600&fit=crop',
    description: 'The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults, but is often read by adolescents for its themes of angst and alienation, and as a critique on superficiality in society.',
    isbn: '978-0-316-76948-0',
    publishedYear: 1951,
    category: 'Coming of Age',
    fileUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=1200&fit=crop',
    fileType: 'image'
  },
  {
    id: '15',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    coverImage: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=400&h=600&fit=crop',
    description: 'The Hobbit, or There and Back Again is a children\'s fantasy novel by English author J. R. R. Tolkien. It was published on 21 September 1937 to wide critical acclaim, being nominated for the Carnegie Medal and awarded a prize from the New York Herald Tribune for best juvenile fiction.',
    isbn: '978-0-547-92822-7',
    publishedYear: 1937,
    category: 'Fantasy',
    fileUrl: 'https://standardebooks.org/ebooks/j-r-r-tolkien/the-hobbit',
    fileType: 'epub'
  },
  {
    id: '16',
    title: 'Harry Potter and the Philosopher\'s Stone',
    author: 'J.K. Rowling',
    coverImage: 'https://images.unsplash.com/photo-1618944847828-82e943c3bdb7?w=400&h=600&fit=crop',
    description: 'Harry Potter and the Philosopher\'s Stone is a fantasy novel written by British author J. K. Rowling. The first novel in the Harry Potter series, it follows Harry Potter, a young wizard who discovers his magical heritage on his eleventh birthday.',
    isbn: '978-0-439-70818-8',
    publishedYear: 1997,
    category: 'Fantasy',
    fileUrl: 'https://www.adobe.com/support/products/enterprise/knowledgecenter/media/c4611_sample_explain.pdf',
    fileType: 'pdf'
  }
];