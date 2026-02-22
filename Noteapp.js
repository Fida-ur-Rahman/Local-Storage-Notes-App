 // DOM Elements
        const noteTitleInput = document.getElementById('noteTitle');
        const noteContentInput = document.getElementById('noteContent');
        const saveNoteButton = document.getElementById('saveNote');
        const clearNoteButton = document.getElementById('clearNote');
        const searchNotesInput = document.getElementById('searchNotes');
        const notesListElement = document.getElementById('notesList');
        const emptyNotesElement = document.getElementById('emptyNotes');
        const totalNotesElement = document.getElementById('totalNotes');
        const lastSavedElement = document.getElementById('lastSaved');
        const colorOptions = document.querySelectorAll('.color-option');
        
        // State variables
        let notes = JSON.parse(localStorage.getItem('notes')) || [];
        let currentNoteId = null;
        let selectedColor = '#ffffff';
        
        // Initialize the app
        function initApp() {
            // Load notes from local storage
            loadNotes();
            updateStats();
            
            // Set up event listeners
            saveNoteButton.addEventListener('click', saveNote);
            clearNoteButton.addEventListener('click', clearForm);
            searchNotesInput.addEventListener('input', filterNotes);
            
            // Color selection
            colorOptions.forEach(option => {
                option.addEventListener('click', function() {
                    // Remove active class from all options
                    colorOptions.forEach(opt => opt.classList.remove('active'));
                    // Add active class to clicked option
                    this.classList.add('active');
                    selectedColor = this.getAttribute('data-color');
                });
            });
            
            // Auto-save feature
            noteTitleInput.addEventListener('input', autoSaveIndicator);
            noteContentInput.addEventListener('input', autoSaveIndicator);
        }
        
        // Load notes from local storage
        function loadNotes() {
            // Clear the current notes list
            notesListElement.innerHTML = '';
            
            if (notes.length === 0) {
                emptyNotesElement.style.display = 'block';
                return;
            }
            
            emptyNotesElement.style.display = 'none';
            
            // Sort notes by last modified date (newest first)
            notes.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified));
            
            // Create a note card for each note
            notes.forEach(note => {
                const noteElement = createNoteElement(note);
                notesListElement.appendChild(noteElement);
            });
        }
        
        // Create a note element
        function createNoteElement(note) {
            const noteCard = document.createElement('div');
            noteCard.className = 'note-card';
            noteCard.style.borderLeftColor = note.color;
            
            // Format the date
            const date = new Date(note.lastModified);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            noteCard.innerHTML = `
                <div class="note-header">
                    <div class="note-title">${note.title}</div>
                </div>
                <div class="note-date">${formattedDate}</div>
                <div class="note-content">${note.content}</div>
                <div class="note-actions">
                    <button class="btn-edit edit-note" data-id="${note.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete delete-note" data-id="${note.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            
            // Add event listeners to edit and delete buttons
            const editButton = noteCard.querySelector('.edit-note');
            const deleteButton = noteCard.querySelector('.delete-note');
            
            editButton.addEventListener('click', () => editNote(note.id));
            deleteButton.addEventListener('click', () => deleteNote(note.id));
            
            return noteCard;
        }
        
        // Save a new note or update an existing one
        function saveNote() {
            const title = noteTitleInput.value.trim();
            const content = noteContentInput.value.trim();
            
            if (!title || !content) {
                alert('Please enter both a title and content for your note.');
                return;
            }
            
            // Create a new note object
            const note = {
                id: currentNoteId || Date.now().toString(),
                title,
                content,
                color: selectedColor,
                lastModified: new Date().toISOString()
            };
            
            // If editing an existing note, replace it
            if (currentNoteId) {
                const noteIndex = notes.findIndex(n => n.id === currentNoteId);
                notes[noteIndex] = note;
            } else {
                // Otherwise, add a new note
                notes.push(note);
            }
            
            // Save to local storage
            localStorage.setItem('notes', JSON.stringify(notes));
            
            // Update UI
            loadNotes();
            updateStats();
            clearForm();
            
            // Show save confirmation
            showSaveConfirmation();
        }
        
        // Edit an existing note
        function editNote(id) {
            const note = notes.find(n => n.id === id);
            
            if (!note) return;
            
            // Populate the form with the note data
            noteTitleInput.value = note.title;
            noteContentInput.value = note.content;
            currentNoteId = note.id;
            
            // Set the color option
            colorOptions.forEach(option => {
                option.classList.remove('active');
                if (option.getAttribute('data-color') === note.color) {
                    option.classList.add('active');
                    selectedColor = note.color;
                }
            });
            
            // Update button text
            saveNoteButton.innerHTML = '<i class="fas fa-save"></i> Update Note';
            
            // Scroll to the editor
            document.querySelector('.editor-container').scrollIntoView({
                behavior: 'smooth'
            });
        }
        
        // Delete a note
        function deleteNote(id) {
            if (!confirm('Are you sure you want to delete this note?')) {
                return;
            }
            
            // Remove the note from the array
            notes = notes.filter(note => note.id !== id);
            
            // Save to local storage
            localStorage.setItem('notes', JSON.stringify(notes));
            
            // Update UI
            loadNotes();
            updateStats();
            
            // If we were editing this note, clear the form
            if (currentNoteId === id) {
                clearForm();
            }
        }
        
        // Clear the form
        function clearForm() {
            noteTitleInput.value = '';
            noteContentInput.value = '';
            currentNoteId = null;
            selectedColor = '#ffffff';
            
            // Reset color options
            colorOptions.forEach(option => {
                option.classList.remove('active');
                if (option.getAttribute('data-color') === '#ffffff') {
                    option.classList.add('active');
                }
            });
            
            // Reset button text
            saveNoteButton.innerHTML = '<i class="fas fa-save"></i> Save Note';
        }
        
        // Filter notes based on search input
        function filterNotes() {
            const searchTerm = searchNotesInput.value.toLowerCase();
            
            // If search is empty, show all notes
            if (!searchTerm) {
                loadNotes();
                return;
            }
            
            // Filter notes
            const filteredNotes = notes.filter(note => 
                note.title.toLowerCase().includes(searchTerm) || 
                note.content.toLowerCase().includes(searchTerm)
            );
            
            // Clear the current notes list
            notesListElement.innerHTML = '';
            
            if (filteredNotes.length === 0) {
                emptyNotesElement.style.display = 'block';
                return;
            }
            
            emptyNotesElement.style.display = 'none';
            
            // Create note elements for filtered notes
            filteredNotes.forEach(note => {
                const noteElement = createNoteElement(note);
                notesListElement.appendChild(noteElement);
            });
        }
        
        // Update statistics
        function updateStats() {
            totalNotesElement.textContent = notes.length;
            
            // Update last saved time
            if (notes.length > 0) {
                const lastNote = notes.reduce((latest, note) => {
                    return new Date(note.lastModified) > new Date(latest.lastModified) ? note : latest;
                });
                
                const lastSavedDate = new Date(lastNote.lastModified);
                const formattedDate = lastSavedDate.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                lastSavedElement.textContent = formattedDate;
            } else {
                lastSavedElement.textContent = 'Never';
            }
        }
        
        // Show save confirmation
        function showSaveConfirmation() {
            const originalText = saveNoteButton.innerHTML;
            
            saveNoteButton.innerHTML = '<i class="fas fa-check"></i> Saved!';
            saveNoteButton.style.backgroundColor = '#4CAF50';
            
            setTimeout(() => {
                saveNoteButton.innerHTML = originalText;
                saveNoteButton.style.backgroundColor = '';
            }, 1500);
        }
        
        // Auto-save indicator
        function autoSaveIndicator() {
            if (noteTitleInput.value.trim() || noteContentInput.value.trim()) {
                lastSavedElement.textContent = 'Unsaved changes...';
            }
        }
        
        // Initialize the app when the page loads
        document.addEventListener('DOMContentLoaded', initApp);
        
        // Add some sample notes on first load if there are no notes
        if (notes.length === 0) {
            const sampleNotes = [
                {
                    id: '1',
                    title: 'Welcome to Local Notes!',
                    content: 'This is a sample note. Your notes are automatically saved in your browser\'s local storage. Try creating your own note!',
                    color: '#e3f2fd',
                    lastModified: new Date().toISOString()
                },
                {
                    id: '2',
                    title: 'Shopping List',
                    content: '1. Milk\n2. Eggs\n3. Bread\n4. Coffee\n5. Fruits',
                    color: '#e8f5e9',
                    lastModified: new Date(Date.now() - 86400000).toISOString() // Yesterday
                },
                {
                    id: '3',
                    title: 'Project Ideas',
                    content: '• Personal blog website\n• Expense tracker app\n• Weather dashboard\n• Recipe collection',
                    color: '#fff8e1',
                    lastModified: new Date(Date.now() - 172800000).toISOString() // 2 days ago
                }
            ];
            
            notes = sampleNotes;
            localStorage.setItem('notes', JSON.stringify(notes));
        }