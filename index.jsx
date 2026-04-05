        const taskInput = document.getElementById('taskInput');
        const startDateInput = document.getElementById('startDate');
        const endDateInput = document.getElementById('endDate');
        const addButton = document.getElementById('addButton');
        const taskList = document.getElementById('taskList');

        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        let editingIndex = -1;

        function renderTasks() {
            taskList.innerHTML = '';
            const now = new Date();
            tasks.forEach((task, index) => {
                const li = document.createElement('li');
                const endDate = task.endDate ? new Date(task.endDate) : null;
                const isOverdue = endDate && endDate < now && !task.completed;
                li.className = (task.completed ? 'completed ' : '') + (isOverdue ? 'overdue' : '');

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.className = 'checkbox';
                checkbox.checked = task.completed;
                checkbox.addEventListener('change', () => toggleTask(index));

                const taskText = document.createElement('span');
                taskText.className = 'task-text';
                taskText.textContent = task.text;

                const dates = document.createElement('div');
                dates.className = 'dates';
                if (task.startDate) {
                    dates.innerHTML += `Start: ${new Date(task.startDate).toLocaleString()}<br>`;
                }
                if (task.endDate) {
                    dates.innerHTML += `End: ${new Date(task.endDate).toLocaleString()}`;
                    if (isOverdue) {
                        dates.innerHTML += ' (Overdue!)';
                    }
                }

                const editBtn = document.createElement('button');
                editBtn.className = 'edit-btn';
                editBtn.textContent = 'Edit';
                editBtn.addEventListener('click', () => startEdit(index));

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = 'Delete';
                deleteBtn.addEventListener('click', () => deleteTask(index));

                li.appendChild(checkbox);
                li.appendChild(taskText);
                li.appendChild(dates);
                li.appendChild(editBtn);
                li.appendChild(deleteBtn);
                taskList.appendChild(li);
            });
        }

        function addTask() {
            const taskText = taskInput.value.trim();
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;
            if (taskText) {
                tasks.push({
                    text: taskText,
                    completed: false,
                    startDate: startDate || null,
                    endDate: endDate || null
                });
                clearInputs();
                saveTasks();
                renderTasks();
                setReminders();
            }
        }

        function startEdit(index) {
            editingIndex = index;
            const task = tasks[index];
            renderTasks();
            const li = taskList.children[index];
            li.innerHTML = '';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', () => toggleTask(index));

            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.className = 'edit-input';
            editInput.value = task.text;

            const startEdit = document.createElement('input');
            startEdit.type = 'datetime-local';
            startEdit.className = 'edit-date';
            startEdit.value = task.startDate ? task.startDate.slice(0, 16) : '';

            const endEdit = document.createElement('input');
            endEdit.type = 'datetime-local';
            endEdit.className = 'edit-date';
            endEdit.value = task.endDate ? task.endDate.slice(0, 16) : '';

            const saveBtn = document.createElement('button');
            saveBtn.className = 'save-btn';
            saveBtn.textContent = 'Save';
            saveBtn.addEventListener('click', () => saveEdit(editInput.value, startEdit.value, endEdit.value));

            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'cancel-btn';
            cancelBtn.textContent = 'Cancel';
            cancelBtn.addEventListener('click', () => cancelEdit());

            li.appendChild(checkbox);
            li.appendChild(editInput);
            li.appendChild(startEdit);
            li.appendChild(endEdit);
            li.appendChild(saveBtn);
            li.appendChild(cancelBtn);
        }

        function saveEdit(newText, newStart, newEnd) {
            if (newText.trim()) {
                tasks[editingIndex].text = newText.trim();
                tasks[editingIndex].startDate = newStart || null;
                tasks[editingIndex].endDate = newEnd || null;
                editingIndex = -1;
                saveTasks();
                renderTasks();
                setReminders();
            }
        }

        function cancelEdit() {
            editingIndex = -1;
            renderTasks();
        }

        function toggleTask(index) {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
        }

        function deleteTask(index) {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            setReminders();
        }

        function saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        function clearInputs() {
            taskInput.value = '';
            startDateInput.value = '';
            endDateInput.value = '';
        }

        function setReminders() {
            // Clear existing timeouts (simplified, in real app use a map)
            // For simplicity, check on load and alert overdue
            const now = new Date();
            tasks.forEach(task => {
                if (task.endDate && !task.completed) {
                    const endTime = new Date(task.endDate);
                    if (endTime > now) {
                        setTimeout(() => {
                            alert(`Reminder: Task "${task.text}" is due now!`);
                        }, endTime - now);
                    }
                }
            });
        }

        // Event listeners
        addButton.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask();
            }
        });

        // Initial render and reminders
        renderTasks();
        setReminders();
    