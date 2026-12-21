
SELECT p.name AS product, c.name AS category, p.price
FROM products p
INNER JOIN categories c ON c.id = p.category_id
ORDER BY c.name, p.name
LIMIT 10;


         product          |   category    |       price                                                                        
--------------------------+---------------+-------
 Face Wash                | Beauty & Care |  7.99
 Hair Dryer               | Beauty & Care | 36.00
 Moisturizer              | Beauty & Care | 15.49
 Shampoo                  | Beauty & Care | 11.99
 Sunscreen Lotion         | Beauty & Care | 13.99
 Algorithms Illustrated   | Books         | 38.99
 Cloud Computing Basics   | Books         | 29.00
 Database Design Guide    | Books         | 42.50
 JavaScript Handbook      | Books         | 34.00
 Mystery Novel Collection | Books         | 21.50
(10 rows)