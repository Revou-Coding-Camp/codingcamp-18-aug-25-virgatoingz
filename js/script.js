document.addEventListener('DOMContentLoaded', function() {
    // Elemen DOM
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const todoList = document.getElementById('todo-list');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const todoError = document.getElementById('todo-error');
    const dateError = document.getElementById('date-error');
    
    // State aplikasi
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Format tanggal untuk tampilan
    function formatDate(dateString) {
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    }
    
    // Validasi form
    function validateForm() {
        let isValid = true;
        
        // Validasi input tugas
        if (todoInput.value.trim() === '') {
            todoError.style.display = 'block';
            isValid = false;
        } else {
            todoError.style.display = 'none';
        }
        
        // Validasi input tanggal
        if (!dateInput.value) {
            dateError.style.display = 'block';
            isValid = false;
        } else {
            dateError.style.display = 'none';
        }
        
        return isValid;
    }
    
    // Tambah tugas baru
    function addTask(event) {
        event.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        const newTask = {
            id: Date.now(),
            title: todoInput.value.trim(),
            date: dateInput.value,
            completed: false
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Reset form
        todoInput.value = '';
        dateInput.value = '';
    }
    
    // Hapus tugas
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
    
    // Tandai tugas sebagai selesai
    function toggleComplete(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    
    // Simpan tugas ke localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Filter tugas
    function filterTasks() {
        let filteredTasks = [];
        
        switch (currentFilter) {
            case 'active':
                filteredTasks = tasks.filter(task => !task.completed);
                break;
            case 'completed':
                filteredTasks = tasks.filter(task => task.completed);
                break;
            default:
                filteredTasks = tasks;
        }
        
        return filteredTasks;
    }
    
    // Render daftar tugas
    function renderTasks() {
        const filteredTasks = filterTasks();
        
        if (filteredTasks.length === 0) {
            todoList.innerHTML = '<li class="empty-state">Tidak ada tugas. Tambahkan tugas baru!</li>';
            return;
        }
        
        todoList.innerHTML = '';
        
        filteredTasks.forEach(task => {
            const taskDate = new Date(task.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const li = document.createElement('li');
            li.className = 'task-item';
            
            if (task.completed) {
                li.classList.add('completed');
            } else if (taskDate < today) {
                li.classList.add('overdue');
            }
            
            li.innerHTML = `
                <div class="task-info">
                    <div class="task-title">${task.title}</div>
                    <div class="task-date">Jatuh tempo: ${formatDate(task.date)}</div>
                </div>
                <div class="task-actions">
                    <button class="complete-btn">${task.completed ? 'Batal' : 'Selesai'}</button>
                    <button class="delete-btn">Hapus</button>
                </div>
            `;
            
            // Event listeners untuk tombol
            li.querySelector('.complete-btn').addEventListener('click', () => toggleComplete(task.id));
            li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
            
            todoList.appendChild(li);
        });
    }
    
    // Atur filter
    function setFilter(filter) {
        currentFilter = filter;
        
        // Update tampilan tombol filter
        filterButtons.forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        renderTasks();
    }
    
    // Event listeners
    todoForm.addEventListener('submit', addTask);
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            setFilter(button.dataset.filter);
        });
    });
    
    // Inisialisasi aplikasi
    renderTasks();
});