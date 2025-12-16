// Configuración
const API_BASE = "http://localhost:3000/api";
let currentTable = "personas";
let currentPage = 1;
let itemsPerPage = 10;
let allData = [];
let filteredData = [];
let currentEditId = null;
let sortColumn = null;
let sortDirection = "asc";

// Definiciones de tablas y campos
const tableConfig = {
    personas: {
        name: "Personas",
        api: "personas",
        fields: [
            { key: "id_persona", label: "ID", type: "number", readonly: true },
            { key: "nombres", label: "Nombres", type: "text", required: true },
            { key: "apellidos", label: "Apellidos", type: "text", required: true },
            { key: "telefono", label: "Teléfono", type: "text" },
            { key: "direccion", label: "Dirección", type: "text" },
            { key: "edad", label: "Edad", type: "number" },
            { key: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] }
        ],
        displayFields: ["id_persona", "nombres", "apellidos", "telefono", "direccion", "edad", "estado"]
    },
    usuarios: {
        name: "Usuarios",
        api: "usuarios",
        fields: [
            { key: "id_usuario", label: "ID", type: "number", readonly: true },
            { key: "id_persona", label: "Persona", type: "select", api: "opciones/personas", required: true },
            { key: "nombre_usuario", label: "Nombre Usuario", type: "text", required: true },
            { key: "contraseña", label: "Contraseña", type: "password" },
            { key: "email", label: "Email", type: "email", required: true },
            { key: "direccion", label: "Dirección", type: "text" }
        ],
        displayFields: ["id_usuario", "nombres", "apellidos", "nombre_usuario", "email", "direccion"]
    },
    clientes: {
        name: "Clientes",
        api: "clientes",
        fields: [
            { key: "id_cliente", label: "ID", type: "number", readonly: true },
            { key: "id_usuario", label: "Usuario", type: "select", api: "opciones/usuarios", required: true },
            { key: "historial_compra", label: "Historial Compra", type: "textarea" },
            { key: "favoritos", label: "Favoritos", type: "textarea" },
            { key: "carrito", label: "Carrito", type: "textarea" },
            { key: "notificaciones", label: "Notificaciones", type: "textarea" }
        ],
        displayFields: ["id_cliente", "nombre_usuario", "nombres", "apellidos", "fecha_registro"]
    },
    categorias: {
        name: "Categorías",
        api: "categorias",
        fields: [
            { key: "id_categoria", label: "ID", type: "number", readonly: true },
            { key: "nombre", label: "Nombre", type: "text", required: true },
            { key: "descripcion", label: "Descripción", type: "textarea" }
        ],
        displayFields: ["id_categoria", "nombre", "descripcion"]
    },
    videojuegos: {
        name: "Videojuegos",
        api: "videojuegos",
        fields: [
            { key: "id_juego", label: "ID", type: "number", readonly: true },
            { key: "nombre", label: "Nombre", type: "text", required: true },
            { key: "descripcion", label: "Descripción", type: "textarea" },
            { key: "precio", label: "Precio", type: "number", step: "0.01", required: true },
            { key: "stock", label: "Stock", type: "number", required: true },
            { key: "plataforma", label: "Plataforma", type: "text" },
            { key: "fecha_lanzamiento", label: "Fecha Lanzamiento", type: "date" },
            { key: "id_categoria", label: "Categoría", type: "select", api: "opciones/categorias", required: false },
            { key: "activo", label: "Activo", type: "checkbox" }
        ],
        displayFields: ["id_juego", "nombre", "precio", "stock", "plataforma", "categoria_nombre", "fecha_lanzamiento", "activo"]
    },
    pedidos: {
        name: "Pedidos",
        api: "pedidos",
        fields: [
            { key: "id_pedido", label: "ID", type: "number", readonly: true },
            { key: "id_cliente", label: "Cliente", type: "select", api: "opciones/clientes", required: true },
            { key: "fecha_pedido", label: "Fecha Pedido", type: "datetime-local", readonly: true },
            { key: "estado", label: "Estado", type: "select", options: ["Pendiente", "Pagado", "Enviado", "Entregado", "Cancelado"], required: true },
            { key: "total", label: "Total", type: "number", step: "0.01", required: true },
            { key: "direccion_envio", label: "Dirección Envío", type: "text" }
        ],
        displayFields: ["id_pedido", "nombre_usuario", "nombres", "apellidos", "fecha_pedido", "estado", "total"]
    },
    detalle_pedido: {
        name: "Detalle Pedido",
        api: "detalle_pedido",
        fields: [
            { key: "id_detalle", label: "ID", type: "number", readonly: true },
            { key: "id_pedido", label: "Pedido", type: "select", api: "opciones/pedidos", required: true },
            { key: "id_juego", label: "Videojuego", type: "select", api: "opciones/videojuegos", required: true },
            { key: "cantidad", label: "Cantidad", type: "number", required: true },
            { key: "precio_unitario", label: "Precio Unitario", type: "number", step: "0.01", required: true },
            { key: "subtotal", label: "Subtotal", type: "number", step: "0.01", required: true }
        ],
        displayFields: ["id_detalle", "id_pedido", "juego_nombre", "cantidad", "precio_unitario", "subtotal"]
    },
    pagos: {
        name: "Pagos",
        api: "pagos",
        fields: [
            { key: "id_pago", label: "ID", type: "number", readonly: true },
            { key: "id_pedido", label: "Pedido", type: "select", api: "opciones/pedidos", required: true },
            { key: "metodo_pago", label: "Método Pago", type: "select", options: ["Tarjeta", "Yape", "Plin", "Transferencia", "Paypal"], required: true },
            { key: "monto", label: "Monto", type: "number", step: "0.01", required: true },
            { key: "fecha_pago", label: "Fecha Pago", type: "datetime-local", readonly: true },
            { key: "referencia", label: "Referencia", type: "text" }
        ],
        displayFields: ["id_pago", "id_pedido", "metodo_pago", "monto", "fecha_pago", "referencia"]
    }
};

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
    if (!isLoggedIn()) {
        window.location.href = "/";
        return;
    }

    // Check for guest user
    const user = JSON.parse(localStorage.getItem("usuario_logueado"));
    if (user) {
        if (user.nombre_usuario === "Invitado") {
            document.getElementById("section-personal").style.display = "none";
            document.getElementById("userModeText").textContent = "Modo Usuario";
            document.getElementById("userRoleBadge").textContent = "Invitado";

            // If hash is pointing to a restricted section (or default), redirect to allowed section
            if (!window.location.hash || ["#personas", "#usuarios", "#clientes"].includes(window.location.hash)) {
                window.location.hash = "videojuegos";
            }
        } else {
            // For admin, ensure all sections are visible and text is correct
            // (Though default static HTML is already Admin, good to be explicit if mixed)
            document.getElementById("userModeText").textContent = "Modo Administrador";
            document.getElementById("userRoleBadge").textContent = "Admin";
        }
    }

    const hash = window.location.hash ? window.location.hash.substring(1) : (user && user.nombre_usuario === "Invitado" ? "videojuegos" : "personas");
    const initialTable = tableConfig[hash] ? hash : (user && user.nombre_usuario === "Invitado" ? "videojuegos" : "personas");
    loadTable(initialTable);
});

// Verificar sesión
function isLoggedIn() {
    return localStorage.getItem("usuario_logueado") !== null;
}

// Cargar tabla
async function loadTable(tableName) {
    const requiresAuth = ["usuarios", "detalle_pedido"];

    if (requiresAuth.includes(tableName) && !isLoggedIn()) {
        window.location.href = "/";
        return;
    }

    currentTable = tableName;
    currentPage = 1;
    sortColumn = null;
    sortDirection = "asc";

    const config = tableConfig[tableName];
    if (!config) return;

    updateActiveNav(tableName);
    window.location.hash = `#${tableName}`;
    document.getElementById("breadcrumb").textContent = `/ ${config.name}`;
    document.getElementById("searchInput").value = "";

    try {
        const response = await fetch(`${API_BASE}/${config.api}`);
        if (!response.ok) throw new Error("Error al cargar datos");

        allData = await response.json();
        filteredData = [...allData];
        renderTable();
        updatePagination();
    } catch (error) {
        console.error("Error:", error);
        alert("Error al cargar los datos");
    }
}

// Renderizar tabla
function renderTable() {
    const config = tableConfig[currentTable];
    const tableHead = document.getElementById("tableHead");
    const tableBody = document.getElementById("tableBody");

    // Build Header HTML
    let headerHtml = "<tr>";

    // Data columns
    config.displayFields.forEach(field => {
        const fieldConfig = config.fields.find(f => f.key === field);
        const label = fieldConfig ? fieldConfig.label : field;
        headerHtml += `<th class='sortable' onclick='sortTable("${field}")'>${label}</th>`;
    });

    // Action column (moved to end)
    headerHtml += "<th class='sortable' onclick='sortTable(\"id\")'>Action</th>";
    headerHtml += "</tr>";

    tableHead.innerHTML = headerHtml;

    // Body
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageData = filteredData.slice(start, end);

    tableBody.innerHTML = "";

    if (pageData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${config.displayFields.length + 1}" style="text-align: center; padding: 40px;">No hay datos disponibles</td></tr>`;
        return;
    }

    pageData.forEach(row => {
        const idKey = config.fields.find(f => f.key.includes("id_"))?.key || config.fields[0].key;
        const id = row[idKey];

        let rowHtml = "<tr>";

        // Data columns
        config.displayFields.forEach(field => {
            let value = row[field];
            if (value === null || value === undefined) {
                value = "-";
            } else if (typeof value === "boolean" || (field === "activo" && (value === 0 || value === 1))) {
                // Manejar booleanos y campos TINYINT(1) como activo
                const boolValue = typeof value === "boolean" ? value : value === 1;
                value = boolValue ? "Sí" : "No";
            } else if (field.includes("fecha") || field === "fecha_pedido" || field === "fecha_pago" || field === "fecha_registro" || field === "fecha_lanzamiento" || field === "fecha_creacion") {
                // Formatear fechas
                if (value) {
                    value = formatDate(value);
                } else {
                    value = "-";
                }
            } else if (typeof value === "number" && (field.includes("precio") || field.includes("monto") || field.includes("total") || field.includes("subtotal"))) {
                // Formatear valores monetarios
                // Check if it's an integer that shouldn't be formatted as currency (like ID if it slipped in, or age)
                // usage of 'precio', 'monto' etc usually implies currency.
                value = `$${parseFloat(value).toFixed(2)}`;
            }
            rowHtml += `<td>${value}</td>`;
        });

        // Action buttons (moved to end)
        rowHtml += `<td class="action-buttons">
            <button class="btn-view btn-sm" onclick="viewRecord(${id})" title="Ver">👁</button>
            <button class="btn-edit btn-sm" onclick="editRecord(${id})" title="Editar">✏</button>
            <button class="btn-delete btn-sm" onclick="deleteRecord(${id})" title="Eliminar">✕</button>
        </td>`;

        rowHtml += "</tr>";
        tableBody.innerHTML += rowHtml;
    });
}

// Ordenar tabla
function sortTable(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === "asc" ? "desc" : "asc";
    } else {
        sortColumn = column;
        sortDirection = "asc";
    }

    filteredData.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        if (aVal === null || aVal === undefined) aVal = "";
        if (bVal === null || bVal === undefined) bVal = "";

        if (typeof aVal === "string") {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (sortDirection === "asc") {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        } else {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
        }
    });

    renderTable();
}

// Búsqueda
function handleSearch() {
    const searchTerm = document.getElementById("searchInput").value.toLowerCase();
    const config = tableConfig[currentTable];

    if (!searchTerm) {
        filteredData = [...allData];
    } else {
        filteredData = allData.filter(row => {
            return config.displayFields.some(field => {
                const value = row[field];
                return value && value.toString().toLowerCase().includes(searchTerm);
            });
        });
    }

    currentPage = 1;
    renderTable();
    updatePagination();
}

// Paginación
function updatePagination() {
    const total = filteredData.length;
    const start = total === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, total);

    document.getElementById("paginationInfo").textContent = `Results ${start} to ${end} of ${total}`;

    const totalPages = Math.ceil(total / itemsPerPage);
    const pageNumbers = document.getElementById("pageNumbers");
    pageNumbers.innerHTML = "";

    const maxPages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
        startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.className = `page-number ${i === currentPage ? "active" : ""}`;
        pageBtn.textContent = i;
        pageBtn.onclick = () => {
            currentPage = i;
            renderTable();
            updatePagination();
        };
        pageNumbers.appendChild(pageBtn);
    }
}

function changePage(direction) {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    if (direction === -1 && currentPage > 1) {
        currentPage--;
    } else if (direction === 1 && currentPage < totalPages) {
        currentPage++;
    } else if (direction === 999) {
        currentPage = totalPages;
    } else if (direction === -999) {
        currentPage = 1;
    }

    renderTable();
    updatePagination();
}

// Cambiar items por página
document.getElementById("resultsPerPage").addEventListener("change", (e) => {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
    updatePagination();
});

// Abrir modal agregar
async function openAddModal() {
    currentEditId = null;
    document.getElementById("modalTitle").textContent = `Agregar ${tableConfig[currentTable].name}`;
    await renderForm();
    document.getElementById("modal").classList.add("show");
}

// Editar registro
async function editRecord(id) {
    currentEditId = id;
    const config = tableConfig[currentTable];

    try {
        const response = await fetch(`${API_BASE}/${config.api}/${id}`);
        if (!response.ok) throw new Error("Error al cargar registro");

        const data = await response.json();
        document.getElementById("modalTitle").textContent = `Editar ${config.name}`;
        await renderForm(data);
        document.getElementById("modal").classList.add("show");
    } catch (error) {
        console.error("Error:", error);
        alert("Error al cargar el registro");
    }
}

// Ver registro
async function viewRecord(id) {
    const config = tableConfig[currentTable];

    try {
        const response = await fetch(`${API_BASE}/${config.api}/${id}`);
        if (!response.ok) throw new Error("Error al cargar registro");

        const data = await response.json();
        const viewBody = document.getElementById("viewModalBody");
        viewBody.innerHTML = "";

        config.fields.forEach(field => {
            let value = data[field.key];
            if (value === null || value === undefined) value = "-";
            if (typeof value === "boolean") value = value ? "Sí" : "No";
            if (value instanceof Date) value = formatDate(value);

            viewBody.innerHTML += `
                <div class="view-detail">
                    <label>${field.label}</label>
                    <div class="value">${value}</div>
                </div>
            `;
        });

        document.getElementById("viewModal").classList.add("show");
    } catch (error) {
        console.error("Error:", error);
        alert("Error al cargar el registro");
    }
}

// Renderizar formulario
async function renderForm(data = {}) {
    const config = tableConfig[currentTable];
    const formBody = document.getElementById("modalBody");
    formBody.innerHTML = "";

    for (const field of config.fields) {
        const formGroup = document.createElement("div");
        formGroup.className = "form-group";

        const label = document.createElement("label");
        label.textContent = field.label + (field.required ? " *" : "");
        formGroup.appendChild(label);

        let input;

        if (field.type === "select" && field.api) {
            // Select con datos de API
            input = document.createElement("select");
            input.id = field.key;
            input.innerHTML = "<option value=''>Seleccionar...</option>";

            try {
                const response = await fetch(`${API_BASE}/${field.api}`);
                if (response.ok) {
                    const options = await response.json();
                    options.forEach(opt => {
                        const option = document.createElement("option");
                        // Buscar el ID correcto
                        const idKey = Object.keys(opt).find(k => k.includes("id_"));
                        option.value = opt[idKey] || opt.id || Object.values(opt)[0];

                        // Buscar el texto a mostrar
                        const displayKeys = ["nombre", "usuario", "nombres", "apellidos", "nombre_usuario"];
                        const displayKey = displayKeys.find(k => Object.keys(opt).some(ok => ok.includes(k)));
                        if (displayKey) {
                            const key = Object.keys(opt).find(ok => ok.includes(displayKey));
                            option.textContent = opt[key] || option.value;
                        } else {
                            // Si no hay nombre, combinar varios campos
                            const textParts = Object.values(opt).slice(0, 3).filter(v => v && typeof v === "string");
                            option.textContent = textParts.join(" ") || option.value;
                        }

                        if (data[field.key] == option.value) option.selected = true;
                        input.appendChild(option);
                    });
                }
            } catch (error) {
                console.error("Error cargando opciones:", error);
            }
        } else if (field.type === "select") {
            // Select con opciones estáticas
            input = document.createElement("select");
            input.id = field.key;
            field.options.forEach(opt => {
                const option = document.createElement("option");
                option.value = opt;
                option.textContent = opt;
                if (data[field.key] === opt) option.selected = true;
                input.appendChild(option);
            });
        } else if (field.type === "textarea") {
            input = document.createElement("textarea");
            input.id = field.key;
            input.value = data[field.key] || "";
        } else if (field.type === "checkbox") {
            input = document.createElement("input");
            input.type = "checkbox";
            input.id = field.key;
            // Manejar valores 0/1 de MySQL como booleanos
            const checkedValue = data[field.key];
            input.checked = checkedValue === true || checkedValue === 1 || checkedValue === "1";
        } else {
            input = document.createElement("input");
            input.type = field.type || "text";
            input.id = field.key;

            let value = data[field.key] || "";
            // Formatear fechas para inputs de tipo date y datetime-local
            if ((field.type === "date" || field.type === "datetime-local") && value) {
                if (typeof value === "string") {
                    // Si viene como string de MySQL (YYYY-MM-DD o YYYY-MM-DD HH:mm:ss)
                    const date = new Date(value);
                    if (!isNaN(date.getTime())) {
                        if (field.type === "date") {
                            value = date.toISOString().split('T')[0];
                        } else {
                            // datetime-local necesita formato YYYY-MM-DDTHH:mm
                            const year = date.getFullYear();
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const day = String(date.getDate()).padStart(2, '0');
                            const hours = String(date.getHours()).padStart(2, '0');
                            const minutes = String(date.getMinutes()).padStart(2, '0');
                            value = `${year}-${month}-${day}T${hours}:${minutes}`;
                        }
                    }
                }
            }

            input.value = value;
            if (field.step) input.step = field.step;
            if (field.readonly) input.readOnly = true;
        }

        if (field.required && !field.readonly) {
            input.required = true;
        }

        formGroup.appendChild(input);
        formBody.appendChild(formGroup);
    }
}

// Guardar registro
async function saveRecord() {
    const config = tableConfig[currentTable];
    const formData = {};

    config.fields.forEach(field => {
        const input = document.getElementById(field.key);
        if (field.type === "checkbox") {
            formData[field.key] = input.checked ? 1 : 0;
        } else if (input && !field.readonly) {
            let value = input.value;
            // Convertir campos vacíos de foreign keys a null
            if (field.api && (value === "" || value === null || value === "Seleccionar...")) {
                value = null;
            }
            // Convertir campos numéricos vacíos a null
            if (field.type === "number" && (value === "" || value === null)) {
                value = null;
            }
            // Convertir campos de fecha vacíos a null
            if (field.type === "date" && (value === "" || value === null)) {
                value = null;
            }
            formData[field.key] = value;
        }
    });

    try {
        const url = currentEditId
            ? `${API_BASE}/${config.api}/${currentEditId}`
            : `${API_BASE}/${config.api}`;

        const method = currentEditId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Error al guardar");
        }

        closeModal();
        loadTable(currentTable);
        alert(currentEditId ? "Registro actualizado" : "Registro agregado");
    } catch (error) {
        console.error("Error:", error);
        alert("Error: " + error.message);
    }
}

// Eliminar registro
async function deleteRecord(id) {
    if (!confirm("¿Está seguro de eliminar este registro?")) return;

    const config = tableConfig[currentTable];

    try {
        const response = await fetch(`${API_BASE}/${config.api}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Error al eliminar");

        loadTable(currentTable);
        alert("Registro eliminado");
    } catch (error) {
        console.error("Error:", error);
        alert("Error al eliminar el registro");
    }
}

// Cerrar modales
function closeModal() {
    document.getElementById("modal").classList.remove("show");
    currentEditId = null;
}

function closeViewModal() {
    document.getElementById("viewModal").classList.remove("show");
}

// Navegación sidebar
function toggleSection(sectionId) {
    const section = event.target.closest(".nav-section");
    section.classList.toggle("expanded");
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function updateActiveNav(tableName) {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    const activeItem = Array.from(document.querySelectorAll(".nav-item")).find(item => {
        return item.textContent.includes(tableConfig[tableName].name);
    });

    if (activeItem) {
        activeItem.classList.add("active");
    }
}

// Utilidades
function formatDate(date) {
    if (!date) return "-";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "-";

    // Si es solo fecha (sin hora), mostrar solo fecha
    const hasTime = date.toString().includes(":") || date.toString().includes("T");

    if (hasTime) {
        return d.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } else {
        return d.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }
}

// Cerrar modal al hacer clic fuera
window.onclick = function (event) {
    const modal = document.getElementById("modal");
    const viewModal = document.getElementById("viewModal");

    if (event.target === modal) {
        closeModal();
    }
    if (event.target === viewModal) {
        closeViewModal();
    }
}

// Función de Cerrar Sesión
function logout() {
    const user = JSON.parse(localStorage.getItem("usuario_logueado"));
    const isGuest = user && user.nombre_usuario === "Invitado";

    localStorage.removeItem("usuario_logueado");

    if (isGuest) {
        window.location.href = "/"; // Ir a selección de roles
    } else {
        window.location.href = "/login"; // Ir al login
    }
}
