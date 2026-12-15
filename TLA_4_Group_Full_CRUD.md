

| CC013.23 • WEB APPLICATIONS DEVELOPMENT 2 • GROUP LABORATORY PROJECT TLA 4 (Group): Full CRUD Implementation (Create, Read, Update, Delete) Author & Creator: Sir Joshua M. Cister (https\://github.com/jcister)  \|  Starter Repo: https\://github.com/jcister/cc013-23-fullstack-template.git |
| :---- |

**Disclosure & IT/IP Notice:** This worksheet and companion interactive platform are independent supplemental learning materials created by Sir Joshua M. Cister (github.com/jcister) and are NOT an official workbook or institutional publication of the College of Computer Studies (CCS). For educational, non-commercial use. Retain author attribution when cloning/forking, practice academic integrity, and never commit .env secrets or personal data (PII).

# **Existing Group Roster & Role Assignment**

Work with your existing group and assign the following roles among your members (one submission per group; list all member names):

| Group Member Name | Assigned Role |  |  | Initials |
| :---- | :---- | :---- | :---- | :---- |
| Caban, Kristan Paul B. | Backend / Database Lead (Migrations, Models, Seeders, Validation) |  |  | C. K. P. B.  |
| Khee,Davey James A | API & Controller Lead (REST Endpoints, PUT/DELETE, Tests) |  |  | K. D. J. A. |
| Villaquer, Janjoe Carl C. | Frontend CRUD UI Lead (React Edit Modal/Inline UI, Delete Action, State Sync) |  |  | V. J. C. C. |
| Antonio Kierby M.   Larutin Chramthonne Jude C.  | QA & Git Hygiene Lead (F5 Testing, 422 Cases, Git Commits & README) |  |  | A, K, M. L, C, J, C. |
| **Section / Schedule** |  | **Date** | **Group Score** |  |
| BSIT-2A |  | December 16, 2026 | \_\_\_\_ / 30 |  |

# **Full CRUD Architecture Map (Reference Step 8 in Simulator)**

| Operation | HTTP Verb & Endpoint | Controller Method | Status | React State Sync Pattern |
| :---- | :---- | :---- | :---- | :---- |
| **C — Create** | POST /api/products | store() | 201 / 422 | setProducts(prev \=\> \[created, ...prev\]) |
| **R — Read** | GET /api/products | index() | 200 OK | setProducts(response.data) |
| **U — Update** | PUT /api/products/{id} | update() | 200 / 422 | setProducts(prev \=\> prev.map(p \=\> p.id \=== id ? upd : p)) |
| **D — Delete** | DELETE /api/products/{id} | destroy() | 200 OK | setProducts(prev \=\> prev.filter(p \=\> p.id \!== id)) |

# **Phase 1 — Backend Full CRUD Verification & Hardening (Backend & API Leads)**

## **Step 1 — Verify Pre-Wired REST CRUD Routes**

**• File Path:** backend/routes/api.php

**php artisan route:list \--path=api**

**Checkpoint:** ☐ Confirm GET, POST, PUT\|PATCH, and DELETE routes for api/products appear.

## **Step 2 — Harden update() & destroy() in ProductController.php**

**• File Path:** backend/app/Http/Controllers/ProductController.php

public function update(Request \$request, Product \$product): JsonResponse  
{  
    \$data \= \$request-\>validate(\[  
        'category\_id' \=\> 'required\|exists:categories,id',  
        'name'        \=\> 'required\|string\|min:3\|max:120',  
        'price'       \=\> 'required\|numeric\|min:0',  
        'stock'       \=\> 'required\|integer\|min:0',  
    \]);  
    \$product-\>update(\$data);  
    return response()-\>json(\$product-\>load('category'), 200);  
}

public function destroy(Product \$product): JsonResponse  
{  
    \$product-\>delete();  
    return response()-\>json(\['message' \=\> 'Product deleted.', 'deleted\_id' \=\> \$product-\>id\], 200);  
}

**Checkpoint:** ☐ Run PHPUnit tests and confirm all backend CRUD tests pass.

# **Phase 2 — Frontend Full CRUD Wiring: Update & Delete (Frontend UI Lead)**

## **Step 3 — Add State Sync Handlers in App.jsx**

**• File Path:** frontend/src/App.jsx — Add handleProductUpdated & handleProductDeleted and pass both as props to \<ProductTable /\>.

function handleProductUpdated(updatedProduct) {  
  setProducts((prev) \=\> prev.map((item) \=\> (item.id \=== updatedProduct.id ? updatedProduct : item)));  
}  
function handleProductDeleted(deletedId) {  
  setProducts((prev) \=\> prev.filter((item) \=\> item.id \!== deletedId));  
}

## **Step 4 — Wire Inline Edit (PUT) & Delete (DELETE) in ProductTable.jsx**

**• File Path:** frontend/src/components/ProductTable.jsx (full handler snippet also in TLA\_4\_Group\_Full\_CRUD.md).

// UPDATE (PUT /api/products/{id}) \-\> 200 OK or catch 422 validation message  
const res \= await axiosClient.put(\`/products/\${id}\`, { category\_id, name, price, stock });  
onProductUpdated(res.data);

// DELETE (DELETE /api/products/{id}) \-\> confirm dialog \-\> 200 OK  
if (\!window.confirm(\`Delete "\${product.name}" from MySQL permanently?\`)) return;  
await axiosClient.delete(\`/products/\${product.id}\`);  
onProductDeleted(product.id);

**Checkpoint:** ☐ Add an Actions column (Edit / Delete; inline inputs \+ Save / Cancel when editing) and render 422 edit errors cleanly.

# **Phase 3 — Group Domain Extension (Full Existing Group)**

**☐** Extend Full CRUD (GET, POST, PUT, DELETE \+ 422 Guard) to Suppliers (from TLA 3\) or an instructor-approved second table.

**☐** Confirm both Products and your second resource support all 4 CRUD operations live against MySQL.

# **Phase 4 — Full CRUD QA & F5 Persistence Proofs (Upload to TLA 4\)**

**☐ Screenshot \#1 (Create 201):** Add "CCS Studio Headset" (price 1850, stock 15\) → verify 201 Created in LifecycleTracer.

**☐ Screenshot \#2 (Update 422):** Edit "CCS Studio Headset" with price \-100 or name "A" → verify red 422 blocks MySQL update.

**☐ Screenshot \#3 (Update 200 \+ F5):** Update price to 1999, stock 20 → verify PUT 200 OK, press F5, confirm in MySQL.

**☐ Screenshot \#4 (Delete 200 \+ F5):** Delete a staging product → confirm dialog → DELETE 200 OK → press F5, confirm removed in MySQL.

**☐ Screenshot \#5 (Git Hygiene):** Run git log \--oneline \-n 5 and git status in /backend → meaningful team commits and ZERO .env / vendor/ tracked.

# **Group Reflection Questions**

**Question A:** Why do we use .map() to sync React state after a PUT request, but .filter() after a DELETE request?

***Answer:*** We use `.map()` because it helps us find and update the specific product without changing the other products. Meanwhile, we use `.filter()` after deleting because it removes the selected product from the list. This keeps the displayed data updated without refreshing the page. 

**Question B:** How does Laravel's Route Model Binding (Product \$product) work on PUT /api/products/12? What HTTP status returns if ID 9999 does not exist?

***Answer:*** Laravel automatically finds the product using its ID from the URL. If product ID 12 exists, Laravel will use that product for the update. However, if ID 9999 does not exist, it will return a 404 Not Found status. 

**Question C:** How did your existing group divide commits cleanly while keeping .env secrets private and respecting IT/IP etiquette?

***Answer:*** Our group divided the tasks based on each member's assigned role so everyone could contribute to the project. We kept our commits organized by saving changes related to our assigned tasks. We also made sure that the `.env` file was not uploaded to GitHub to protect private information. Lastly, we respected the original author's work by giving proper credit to the source code and tools we used. 

# **Group Grading Rubric (30 Points)**

| Criteria | Excellent (6 pts) | Proficient (4 pts) | Needs Work (2 pts) |
| :---- | :---- | :---- | :---- |
| **Backend Full CRUD & Validation** | index, store, update, destroy work with strict 422 & proper 200/201 codes. | All 4 work, minor validation gaps on update. | Missing update/destroy or 500 errors. |
| **Frontend Update (PUT) UX** | Edit updates MySQL via PUT, renders 422 cleanly, syncs state via .map(). | Updates DB but needs reload or lacks 422 UI. | Edit broken or hardcoded. |
| **Frontend Delete (DELETE) UX** | Confirms delete, calls DELETE, removes via .filter(), survives F5. | Deletes DB row without confirmation or UI sync. | Delete fails or reverts on F5. |
| **2nd Resource Extension** | Full CRUD cleanly extended to Suppliers (or approved table). | Partial CRUD (e.g., Read \+ Create only). | Extension missing or broken. |
| **QA Proofs, Git & Etiquette** | All 5 screenshots, accurate reflections, balanced commits, clean git status, IP credit. | Minor missing proof or uneven commits. | Committed .env or missing proofs. |

**Attribution & Open-Source Notice:** Created by Sir Joshua M. Cister (https\://github.com/jcister) as an independent supplemental learning platform (not an official CCS workbook). Third-party frameworks (Laravel, React, Vite, Axios, MySQL, Laragon) remain the property of their respective owners.