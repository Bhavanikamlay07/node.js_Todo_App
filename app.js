const express = require('express');
const path = require('path');
const {open} = require('sqlite');
const sqlite3 = require('sqlite3');

const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "todoApplication.db");

let db = null;

const initializeDBAndServer = async()=>{
    try{
        db = await open({filename : dbPath, driver : sqlite3.Database})
        app.listen(3000,()=>{
            console.log("Server running at http://localhost:3000")
        })

    }catch(e){
        console.log(`DB Error : ${e.message}`)
        process.exit(1);
    }
    

};

initializeDBAndServer();

app.get('/todos/',async(request,response)=>{
    const {status,priority,search_q = ''} = request.query;
    let getTodosQuery = ""

    if(status !== undefined && priority!== undefined){
        getTodosQuery = `select * from todo where priority like '%${priority}%' and status like '%${status}%';`
    }
    else if(status !== undefined){
        getTodosQuery   = `select * from todo where status like '%${status}%';`      
        
    }else if(priority !== undefined){
        getTodosQuery = `select * from todo where priority like '%${priority}%';`

    }else if(search_q !== undefined){
        getTodosQuery = `select * from todo where todo LIKE '%${search_q}%';`
    }
    
    const dbResponse = await db.all(getTodosQuery);
    response.send(dbResponse);
})
/*
app.get('/todos/',async(request,response)=>{
    const {priority} = request.query;
    const getPriorityQuery = `select * from todo where priority like '%${priority}%';`;
    const dbResponse = await db.all(getPriorityQuery);
    response.send(dbResponse);
})

app.get('/todos/',async(request,response)=>{
    const {priority,status} = request.query;
    const getPriorityQuery = `select * from todo where priority like '%${priority}%'and status like '%${status}%';`;
    const dbResponse = await db.all(getPriorityQuery);
    response.send(dbResponse);
})

app.get('/todos/',async(request,response)=>{
    const {search_q} = request.query;
    const getPriorityQuery = `select * from todo where todo LIKE '%${search_q}%';`;
    const dbResponse = await db.all(getPriorityQuery);
    response.send(dbResponse);
})
*/

app.get('/todos/:todoId/',async(request,response)=>{
    const {todoId} = request.params;
    const getPriorityQuery = `select * from todo where id = ${todoId};`;
    const dbResponse = await db.get(getPriorityQuery);
    response.send(dbResponse);
})


app.post('/todos/',async(request,response)=>{
    const {id,todo,priority,status} = request.body;
    const createTodo =     `insert into todo(id,todo,priority,status) values( ${id},  '${todo}','${priority}','${status}');`;
    await db.run(createTodo);
    response.send("Todo Successfully Added");
})

app.put('/todos/:todoId/',async(request,response)=>{
    const {todoId} = request.params;
    const {todo,priority,status} = request.body;
    let updateTodo = ""
    let updatedText = ""
    if(status !== undefined){
        updateTodo = `update todo set status = '${status}' where id = ${todoId};`
        updatedText = "Status Updated"
    }else if (priority !== undefined){
        updateTodo = `update todo set priority = '${priority}' where id = ${todoId};`;
        updatedText = "Priority Updated"
    }else if (todo !== undefined){
        updateTodo = `update todo set todo = '${todo}'where id = ${todoId};`;
        updatedText = "Todo Updated"
    }
   
    await db.run(updateTodo);
    response.send(updatedText);
})

/*
app.put('/todos/:todoId/',async(request,response)=>{
    const {todoId} = request.params;
    const {todo,priority,status} = request.body;
    const createTodo =     `update todo set id = ${todoId},  todo = '${todo}',priority = '${priority}',status = '${status}' where id = ${todoId};`;
    await db.run(createTodo);
    response.send("Priority Updated");
})

app.put('/todos/:todoId/',async(request,response)=>{
    const {todoId} = request.params;
    const {todo,priority,status} = request.body;
    const createTodo =     `update todo set id = ${todoId},  todo = '${todo}',priority = '${priority}',status = '${status}' where id = ${todoId};`;
    await db.run(createTodo);
    response.send("Todo Updated");
})
*/

app.delete('/todos/:todoId/',async(request,response)=>{
    const {todoId} = request.params;
  
    const deleteTodo =     `Delete from todo where id = ${todoId};`;
    await db.run(deleteTodo);
    response.send("Todo Deleted");
})

module.exports = app;