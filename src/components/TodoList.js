import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import './TodoList.scss';

export default function TodoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  // Load from local storage
  useEffect(() => {
    const stored = localStorage.getItem('coeurdoran_todo_list');
    if (stored) {
      try {
        setTasks(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing tasks', e);
      }
    }
  }, []);

  // Save to local storage whenever tasks change
  useEffect(() => {
    localStorage.setItem('coeurdoran_todo_list', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      taken: false,
      createdAt: new Date().toISOString()
    };

    setTasks([task, ...tasks]);
    setNewTask('');
  };

  const toggleTaskTaken = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, taken: !task.taken } : task
    ));
  };

  const updateTaskText = (id, newText) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, text: newText } : task
    ));
  };

  const deleteTask = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette tâche ?')) {
      setTasks(tasks.filter(task => task.id !== id));
    }
  };

  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  return (
    <div className="todo-container">
      <div className="todo-header">
        <h2>Tâches / À faire</h2>
        <p>Gérez vos tâches internes. Marquez-les pour indiquer qu'elles sont validées / prises en charge.</p>
      </div>

      <form onSubmit={addTask} className="todo-add-form">
        <input 
          type="text" 
          value={newTask} 
          onChange={(e) => setNewTask(e.target.value)} 
          placeholder="Nouvelle tâche à effectuer..." 
        />
        <button type="submit" className="btn btn-primary" disabled={!newTask.trim()}>
          <Plus size={18} /> Ajouter
        </button>
      </form>

      <div className="todo-list">
        {tasks.length === 0 ? (
          <div className="todo-empty">
            <AlertCircle size={40} />
            <p>Aucune tâche pour le moment.</p>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className={`todo-item ${task.taken ? 'taken' : ''}`}>
              <div className="todo-actions-left">
                <button 
                  className={`btn-take ${task.taken ? 'active' : ''}`} 
                  onClick={() => toggleTaskTaken(task.id)}
                  title={task.taken ? "Annuler la prise en charge" : "Valider / Prendre en charge"}
                >
                  <Check size={18} />
                </button>
              </div>
              <div className="todo-content">
                <input 
                  type="text" 
                  value={task.text} 
                  onChange={(e) => updateTaskText(task.id, e.target.value)} 
                  className={`todo-text-input ${task.taken ? 'text-taken' : ''}`}
                />
                <span className="todo-date">{formatDate(task.createdAt)} {task.taken && "— Pris en charge"}</span>
              </div>
              <div className="todo-actions-right">
                <button className="btn-delete" onClick={() => deleteTask(task.id)} title="Supprimer">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
