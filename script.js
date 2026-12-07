const API = "api.php";
const SOLDE_INITIAL = 4200000;
let operations = [];

const formatAr = n => new Intl.NumberFormat("fr-FR").format(Number(n)) + " Ar";
const formatDate = d => new Date(d + "T00:00:00").toLocaleDateString("fr-FR");

async function api(action, data = null) {
    const options = data === null
        ? { method: "GET" }
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        };

    const response = await fetch(`${API}?action=${action}`, options);
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Erreur serveur");
    return result.data;
}

async function chargerOperations() {
    try {
        operations = await api("list");
        afficherOperations();
    } catch (error) {
        alert("Erreur : " + error.message + "\nVérifiez que XAMPP (Apache et MySQL) est démarré.");
    }
}

function afficherOperations() {
    const tbody = document.querySelector("tbody");
    tbody.innerHTML = "";

    let solde = SOLDE_INITIAL;
    const chronologique = [...operations].sort((a, b) =>
        a.date.localeCompare(b.date) || a.id - b.id
    );
    const soldes = {};
    chronologique.forEach(op => {
        solde += Number(op.entree) - Number(op.sortie);
        soldes[op.id] = solde;
    });

    [...operations].sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
    ).forEach(op => {
        const tr = document.createElement("tr");
        const cells = [
            formatDate(op.date),
            op.designation,
            op.categorie,
            op.entree > 0 ? "+ " + formatAr(op.entree) : "-",
            op.sortie > 0 ? "- " + formatAr(op.sortie) : "-",
            formatAr(soldes[op.id])
        ];
        cells.forEach((value, index) => {
            const td = document.createElement("td");
            td.textContent = value;
            if (index === 3 && op.entree > 0) td.className = "green";
            if (index === 4 && op.sortie > 0) td.className = "red";
            tr.appendChild(td);
        });

        const actions = document.createElement("td");
        const edit = document.createElement("button");
        edit.textContent = "Modifier";
        edit.style.marginRight = "6px";
        edit.onclick = () => modifierOperation(op);
        const del = document.createElement("button");
        del.textContent = "Supprimer";
        del.style.background = "#dc2626";
        del.onclick = () => supprimerOperation(op.id);
        actions.append(edit, del);
        tr.appendChild(actions);
        tbody.appendChild(tr);
    });

    const totalEntree = operations.reduce((s, op) => s + Number(op.entree), 0);
    const totalSortie = operations.reduce((s, op) => s + Number(op.sortie), 0);
    document.querySelector(".income").textContent = formatAr(totalEntree);
    document.querySelector(".expense").textContent = formatAr(totalSortie);
    document.querySelector(".balance").textContent =
        formatAr(SOLDE_INITIAL + totalEntree - totalSortie);
}

async function ajouterOperation() {
    const designation = prompt("Désignation de l'opération :");
    if (designation === null || !designation.trim()) return;

    const categorie = prompt("Catégorie (Vente, Achat, Apport, Autre) :");
    if (categorie === null || !categorie.trim()) return;

    const type = prompt("Type : entrée ou sortie").toLowerCase().trim();
    if (!["entrée", "entree", "sortie"].includes(type)) {
        alert("Choisissez entrée ou sortie.");
        return;
    }

    const montant = Number(prompt("Montant en Ariary :"));
    if (!Number.isSafeInteger(montant) || montant <= 0) {
        alert("Montant invalide.");
        return;
    }

    try {
        await api("create", {
            date: new Date().toISOString().slice(0, 10),
            designation: designation.trim(),
            categorie: categorie.trim(),
            entree: type === "sortie" ? 0 : montant,
            sortie: type === "sortie" ? montant : 0
        });
        await chargerOperations();
    } catch (error) {
        alert(error.message);
    }
}

async function modifierOperation(op) {
    const designation = prompt("Désignation :", op.designation);
    if (designation === null || !designation.trim()) return;
    const categorie = prompt("Catégorie :", op.categorie);
    if (categorie === null || !categorie.trim()) return;
    const type = prompt("Type : entrée ou sortie", op.entree > 0 ? "entrée" : "sortie");
    if (type === null) return;
    const montant = Number(prompt("Montant en Ariary :", op.entree || op.sortie));
    if (!Number.isSafeInteger(montant) || montant <= 0) {
        alert("Montant invalide.");
        return;
    }

    const normalized = type.toLowerCase().trim();
    if (!["entrée", "entree", "sortie"].includes(normalized)) {
        alert("Type invalide.");
        return;
    }

    try {
        await api("update", {
            id: op.id,
            date: op.date,
            designation: designation.trim(),
            categorie: categorie.trim(),
            entree: normalized === "sortie" ? 0 : montant,
            sortie: normalized === "sortie" ? montant : 0
        });
        await chargerOperations();
    } catch (error) {
        alert(error.message);
    }
}

async function supprimerOperation(id) {
    if (!confirm("Voulez-vous supprimer cette opération ?")) return;
    try {
        await api("delete", { id });
        await chargerOperations();
    } catch (error) {
        alert(error.message);
    }
}

function exporterExcel() {
    const lignes = [["Date", "Désignation", "Catégorie", "Entrée", "Sortie", "Solde"]];
    let solde = SOLDE_INITIAL;
    [...operations].sort((a, b) => a.date.localeCompare(b.date)).forEach(op => {
        solde += Number(op.entree) - Number(op.sortie);
        lignes.push([formatDate(op.date), op.designation, op.categorie, op.entree, op.sortie, solde]);
    });
    const csv = "\uFEFF" + lignes.map(row =>
        row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")
    ).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rapport_petite_caisse.csv";
    a.click();
    URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector(".top button").addEventListener("click", ajouterOperation);
    const menu = document.querySelectorAll(".menu button");
    menu[2].addEventListener("click", exporterExcel);
    menu[3].addEventListener("click", () => window.print());
    menu[1].addEventListener("click", () => {
        const mois = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
        alert("Rapport mensuel : " + mois + "\nConsultez les opérations affichées et exportez-les avec Export Excel.");
    });
    chargerOperations();
});
