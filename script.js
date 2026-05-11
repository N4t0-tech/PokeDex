const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');

addTaskBtn.addEventListener('click', () => {

    const taskText = taskInput.value.trim();

    /*
    == compara dos valores
    === compara dos valores y de tipo

    ejemplo 

    let x = 5;
    let y = "5";

    console.log(x == y); // true
    console.log(x === y); // false

    */

    if (taskText !== '') {

        const listItem = document.createElement('li');

        listItem.classList.add('list-group-item');

        listItem.textContent = taskText;

        taskList.appendChild(listItem);

        taskInput.value = '';

    }
});