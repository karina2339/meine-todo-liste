
document.addEventListener('DOMContentLoaded', () => {
    // Referenzen auf HTML-Elemente
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const allFilter = document.getElementById('allFilter');
    const openFilter = document.getElementById('openFilter');
    const completedFilter = document.getElementById('completedFilter');

    // Aktueller Filter-Status
    let currentFilter = 'all';

    // Funktion zum Speichern der Aufgaben im localStorage
    function saveTasks() {
        const tasks = [];
        document.querySelectorAll('#taskList li').forEach(li => {
            tasks.push({
                text: li.dataset.text, // Speichern des ursprünglichen Textes
                completed: li.classList.contains('completed')
            });
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Funktion zum Laden der Aufgaben aus dem localStorage
    function loadTasks() {
        const storedTasks = localStorage.getItem('tasks');
        if (storedTasks) {
            const tasks = JSON.parse(storedTasks);
            tasks.forEach(task => {
                addTaskElement(task.text, task.completed);
            });
        }
    }

    // Funktion zum Hinzufügen eines neuen Aufgaben-Elements
    function addTaskElement(taskText, isCompleted = false) {
        const li = document.createElement('li');
        li.dataset.text = taskText; // Speichern des Textes in einem data-Attribut

        // Aufgaben-Text-Span
        const taskSpan = document.createElement('span');
        taskSpan.textContent = taskText;
        taskSpan.style.flexGrow = '1';
        li.appendChild(taskSpan);

        if (isCompleted) {
            li.classList.add('completed');
        }

        // Klick-Event, um Aufgabe als erledigt zu markieren
        li.addEventListener('click', () => {
            li.classList.toggle('completed');
            saveTasks();
            filterTasks(); // Aktualisiert die Ansicht nach dem Status-Wechsel
        });

        // Bearbeiten-Button
        const editBtn = document.createElement('span');
        editBtn.textContent = '✏️';
        editBtn.className = 'edit-btn';
        editBtn.style.cursor = 'pointer';
        editBtn.addEventListener('click', (event) => {
            event.stopPropagation(); // Verhindert, dass das li-Klick-Event ausgelöst wird
            editTask(li, taskSpan);
        });
        li.appendChild(editBtn);

        // Löschen-Button
        const deleteBtn = document.createElement('span');
        deleteBtn.textContent = '❌';
        deleteBtn.className = 'delete-btn';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            li.remove();
            saveTasks();
            filterTasks(); // Aktualisiert die Ansicht nach dem Löschen
        });
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    }

    // Funktion zum Bearbeiten einer Aufgabe
    function editTask(li, taskSpan) {
        if (li.classList.contains('editing')) {
            return; // Verhindert Bearbeitung, wenn bereits im Bearbeitungsmodus
        }
        
        li.classList.add('editing');
        const originalText = taskSpan.textContent;
        li.innerHTML = ''; // Leere das li-Element

        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = originalText;
        editInput.className = 'edit-input';
        li.appendChild(editInput);
        editInput.focus();

        // Speichern der Bearbeitung
        const saveBtn = document.createElement('span');
        saveBtn.textContent = '✅';
        saveBtn.style.cursor = 'pointer';
        saveBtn.addEventListener('click', () => {
            const newText = editInput.value.trim();
            if (newText !== '') {
                li.dataset.text = newText;
                taskSpan.textContent = newText;
            }
            li.classList.remove('editing');
            li.innerHTML = ''; // Entfernt das Bearbeitungsfeld
            li.appendChild(taskSpan);
            li.appendChild(editBtn);
            li.appendChild(deleteBtn);
            saveTasks();
            filterTasks(); // Aktualisiert die Ansicht nach der Bearbeitung
        });
        li.appendChild(saveBtn);
        
        // Enter-Taste zum Speichern
        editInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                saveBtn.click();
            }
        });
    }

    // Hauptfunktion zum Hinzufügen einer Aufgabe
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            addTaskElement(taskText);
            taskInput.value = '';
            saveTasks();
            filterTasks(); // Stellt sicher, dass die neue Aufgabe im aktuellen Filter angezeigt wird
        }
    }

    // Funktion zum Filtern der Aufgaben
    function filterTasks() {
        document.querySelectorAll('#taskList li').forEach(li => {
            const isCompleted = li.classList.contains('completed');
            if (currentFilter === 'all') {
                li.style.display = 'flex';
            } else if (currentFilter === 'open' && isCompleted) {
                li.style.display = 'none';
            } else if (currentFilter === 'completed' && !isCompleted) {
                li.style.display = 'none';
            } else {
                li.style.display = 'flex';
            }
        });
    }

    // Event-Listener für die Filter-Buttons
    allFilter.addEventListener('click', () => {
        currentFilter = 'all';
        allFilter.classList.add('active');
        openFilter.classList.remove('active');
        completedFilter.classList.remove('active');
        filterTasks();
    });

    openFilter.addEventListener('click', () => {
        currentFilter = 'open';
        allFilter.classList.remove('active');
        openFilter.classList.add('active');
        completedFilter.classList.remove('active');
        filterTasks();
    });

    completedFilter.addEventListener('click', () => {
        currentFilter = 'completed';
        allFilter.classList.remove('active');
        openFilter.classList.remove('active');
        completedFilter.classList.add('active');
        filterTasks();
    });

    // Event-Listener für "Hinzufügen"-Button und "Enter"-Taste
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            addTask();
        }
    });

    // Aufgaben laden, wenn die Seite geladen wird
    loadTasks();
});