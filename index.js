let doncument = window.document;
console.log(doncument);


// Basic state + persistence
        const LS_KEY = 'todos:v1';
        const state = { todos: [], filter: 'all' };

        // Utilities
        const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);

        function load() {
            try {
                const raw = localStorage.getItem(LS_KEY);
                state.todos = raw ? JSON.parse(raw) : [];
            } catch (e) {
                state.todos = [];
            }
        }

        function save() {
            localStorage.setItem(LS_KEY, JSON.stringify(state.todos));
        }

        // CRUD operations
        function addTodo(text) {
            if(text.trim()!==''){
                state.todos.push({ id: uid(), text: text.trim(), completed: false });
            }
            console.log(state.todos);
            save();
            render();
        }

        function toggleTodo(id) {
            const todo = state.todos.find(t => t.id === id);
            console.log(todo.completed);
            if (todo) todo.completed = !todo.completed;
            save();
            render();
        }

        function removeTodo(id) {
            state.todos = state.todos.filter(t => t.id !== id);
            save();
            render();
        }

        function clearCompleted() {
            state.todos = state.todos.filter(x => !x.completed);
            save();
            render();
        }

        function setFilter(f) {
            state.filter = f;
            document.querySelectorAll('.filters button').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.filter === f);
            });
            render();
        }

        // Rendering
        function render() {
            const list = document.getElementById('todo-list');
            list.innerHTML = '';
            const template = document.getElementById('todo-template');

            const visible = state.todos.filter(t => {
                if (state.filter === 'active') return !t.completed;
                if (state.filter === 'completed') return t.completed;
                return true;
            });

            visible.forEach(t => {
                const node = template.content.firstElementChild.cloneNode(true);
                node.dataset.id = t.id;
                node.querySelector('.text').textContent = t.text;
                node.querySelector('.toggle').checked = t.completed;
                if (t.completed) node.classList.add('completed');
                list.appendChild(node);
            });

            document.getElementById('items-left').textContent =
                `${state.todos.filter(t => !t.completed).length} items left`;
        }

        // Events (delegation)
        document.addEventListener('DOMContentLoaded', () => {
            load();
            render();

            const form = document.getElementById('todo-form');
            const input = document.getElementById('todo-input');
            const list = document.getElementById('todo-list');

            form.addEventListener('submit', e => {
                e.preventDefault();
                addTodo(input.value);
                input.value = '';
                input.focus();
            });

            list.addEventListener('click', e => {
                const li = e.target.closest('li.todo-item');
                if (!li) return;
                const id = li.dataset.id;
                if (e.target.classList.contains('delete')) {
                    removeTodo(id);
                } else if (e.target.classList.contains('toggle')) {
                    toggleTodo(id);
                } else if (e.target.classList.contains('edit')) {
                    // placeholder for edit flow
                    const current = state.todos.find(t => t.id === id);
                    const updated = prompt('Edit todo', current.text);
                    if (updated !== null) {
                        current.text = updated.trim();
                        save();
                        render();
                    }
                }
            });

            document.querySelectorAll('.filters button').forEach(btn =>
                btn.addEventListener('click', () => setFilter(btn.dataset.filter))
            );

            document.getElementById('clear-completed').addEventListener('click', clearCompleted);
        });