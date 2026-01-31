from flask import Flask, request, jsonify

from flask_cors import CORS

from database import task_collection

from bson.objectid import ObjectId



app = Flask(__name__)

CORS(app)



@app.route('/api/tasks', methods=['GET'])

def get_tasks():

    tasks = []

    for task in task_collection.find():

        task['_id'] = str(task['_id'])

        tasks.append(task)

    return jsonify(tasks)



@app.route('/api/tasks', methods=['POST'])

def create_task():

    data = request.json

    task = {

        'title': data['title'],

        'description': data['description'],

        'status': data['status']

    }

    task_collection.insert_one(task)

    return jsonify({'message': 'Task created successfully'}), 201



@app.route('/api/tasks/<task_id>', methods=['PUT'])

def update_task(task_id):

    data = request.json

    task_collection.update_one(

        {'_id': ObjectId(task_id)},

        {'$set': {'status': data['status']}}

    )

    return jsonify({'message': 'Task updated'})



@app.route('/api/tasks/<task_id>', methods=['DELETE'])

def delete_task(task_id):

    task_collection.delete_one({'_id': ObjectId(task_id)})

    return jsonify({'message': 'Task deleted'})



if __name__ == '__main__':

    app.run(debug=True) 