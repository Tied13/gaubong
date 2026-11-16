import os
from flask import Flask, redirect, url_for, jsonify
from config import Config
from models.db import close_db, init_sql_server_db
from controllers.auth_controller import auth_bp
from controllers.admin_controller import admin_bp
from controllers.lecturer_controller import lecturer_bp
from controllers.student_controller import student_bp

app = Flask(__name__, static_folder='static', template_folder='templates')
app.config.from_object(Config)

# Dong ket noi sau moi request (neu co)
app.teardown_appcontext(close_db)

# Dang ky cac Blueprints cho he thong
app.register_blueprint(auth_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(lecturer_bp)
app.register_blueprint(student_bp)

# Health check route cho Render / Cloud monitoring
@app.route('/health')
def health():
    return jsonify({"status": "healthy"}), 200

# Route mac dinh: Chuyen huong ve trang dang nhap
@app.route('/')
def index():
    return redirect(url_for('auth.login'))

# Kiem tra ket noi CSDL khi ung dung khoi dong (hoat dong ca voi gunicorn va python app.py)
try:
    with app.app_context():
        init_sql_server_db()
except Exception as e:
    print(f"[!] Warning on DB init at startup: {e}")

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug_mode = os.environ.get('FLASK_DEBUG', 'False').lower() in ('true', '1')
    print("==================================================")
    print("Launch the Course Registration system ...")
    print(f"Access the website at: http://0.0.0.0:{port}")
    print("==================================================")
    app.run(host='0.0.0.0', debug=debug_mode, port=port)


