const STORAGE_KEY = "legislativeDocuments";

let records = loadRecords();

const modal =
    new bootstrap.Modal(
        document.getElementById("recordModal")
    );

function loadRecords(){

    try{

        const data =
            JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

        return Array.isArray(data)
            ? data
            : [];

    }catch{

        return [];
    }
}

function saveToStorage(){

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(records)
    );
}

function renderRecords(data = records){

    const tbody =
        document.getElementById("tableBody");

    tbody.innerHTML = "";

    if(data.length === 0){

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No records found
                </td>
            </tr>
        `;

        return;
    }

    data.forEach(record => {

        tbody.innerHTML += `
            <tr>
                <td>${record.type}</td>
                <td>${record.documentNumber}</td>
                <td>${record.title}</td>
                <td>${record.datePassed}</td>
                <td>${record.author}</td>

                <td>

                    <button
                        class="btn btn-info btn-sm"
                        onclick="viewRecord('${record.id}')">
                        View
                    </button>

                    <button
                        class="btn btn-secondary btn-sm"
                        onclick="editRecord('${record.id}')">
                        Edit
                    </button>

                    <button
                        class="btn btn-danger btn-sm"
                        onclick="deleteRecord('${record.id}')">
                        Delete
                    </button>

                </td>
            </tr>
        `;
    });
}

function clearForm(){

    document.getElementById("recordId").value = "";
    document.getElementById("type").value = "";
    document.getElementById("documentNumber").value = "";
    document.getElementById("title").value = "";
    document.getElementById("datePassed").value = "";
    document.getElementById("author").value = "";

    enableFields();
}

function enableFields(){

    document
        .querySelectorAll("#recordModal input, #recordModal select")
        .forEach(el => el.disabled = false);
}

function openAddModal(){

    clearForm();

    document.getElementById("modalTitle").textContent =
        "Add Record";
	document.getElementById("saveButton").style.display = "inline-block";
    modal.show();
}

function saveRecord(){

    const id =
        document.getElementById("recordId").value;

    const type =
        document.getElementById("type").value.trim();

    const documentNumber =
        document.getElementById("documentNumber").value.trim();

    const title =
        document.getElementById("title").value.trim();

    const datePassed =
        document.getElementById("datePassed").value;

    const author =
        document.getElementById("author").value.trim();
		
	const today = new Date().toISOString().split("T")[0];

	if (datePassed > today) {
    alert("Date Passed cannot be a future date.");
    return;
	}

    if(
        !type ||
        !documentNumber ||
        !title ||
        !datePassed ||
        !author
    ){
        alert("All fields are required.");
        return;
    }

    const pattern = /^\d{4}-\d{4}$/;

    if(!pattern.test(documentNumber)){
        alert(
            "Document Number must be in format 0001-2026"
        );
        return;
    }

    const duplicate =
        records.some(r =>
            r.type === type &&
            r.documentNumber === documentNumber &&
            r.id !== id
        );

    if(duplicate){
        alert(
            "Duplicate document number under the same document type."
        );
        return;
    }

    const record = {
        id: id || Date.now().toString(),
        type,
        documentNumber,
        title,
        datePassed,
        author
    };

    if(id){

        const index =
            records.findIndex(
                r => r.id === id
            );

        records[index] = record;

    }else{

        records.push(record);
    }

    saveToStorage();
    renderRecords();

    modal.hide();

    alert("Record saved successfully.");
}

function editRecord(id){

    const record =
        records.find(r => r.id === id);

    document.getElementById("recordId").value =
        record.id;

    document.getElementById("type").value =
        record.type;

    document.getElementById("documentNumber").value =
        record.documentNumber;

    document.getElementById("title").value =
        record.title;

    document.getElementById("datePassed").value =
        record.datePassed;

    document.getElementById("author").value =
        record.author;

    enableFields();

    document.getElementById("modalTitle").textContent =
        "Edit Record";
	document.getElementById("saveButton").style.display = "inline-block";

    modal.show();
}

function viewRecord(id){

    const record =
        records.find(r => r.id === id);

    document.getElementById("recordId").value =
        record.id;

    document.getElementById("type").value =
        record.type;

    document.getElementById("documentNumber").value =
        record.documentNumber;

    document.getElementById("title").value =
        record.title;

    document.getElementById("datePassed").value =
        record.datePassed;

    document.getElementById("author").value =
        record.author;

    document
        .querySelectorAll("#recordModal input, #recordModal select")
        .forEach(el => el.disabled = true);

    document.getElementById("modalTitle").textContent =
        "View Record";
	document.getElementById("saveButton").style.display = "none";

    modal.show();
}

function deleteRecord(id){

    const confirmed =
        confirm(
            "Are you sure you want to delete this record?"
        );

    if(!confirmed) return;

    records =
        records.filter(
            r => r.id !== id
        );

    saveToStorage();
    renderRecords();

    alert("Record deleted.");
}

function applyFilters(){

    const search =
        document.getElementById("searchInput")
        .value
        .toLowerCase();

    const type =
        document.getElementById("filterType")
        .value;

    let filtered = [...records];

    if(type !== "All"){

        filtered =
            filtered.filter(
                r => r.type === type
            );
    }

    if(search){

        filtered =
            filtered.filter(r =>

                r.documentNumber
                    .toLowerCase()
                    .includes(search)

                ||

                r.title
                    .toLowerCase()
                    .includes(search)
            );
    }

    renderRecords(filtered);
}

document
.getElementById("searchInput")
.addEventListener(
    "input",
    applyFilters
);

document
.getElementById("filterType")
.addEventListener(
    "change",
    applyFilters
);

renderRecords();