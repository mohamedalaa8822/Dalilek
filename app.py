from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from data import MOCK_PROPERTIES

app = Flask(__name__)
app.secret_key = 'super-secret-key'  # Replace with a real secret key in production

@app.route('/')
def map_view():
    return render_template('map.html', properties=MOCK_PROPERTIES)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        # Simple auth logic for mock purposes
        email = request.form.get('email')
        if email == 'admin@example.com' or email == 'admin':
            session['user'] = {'email': email, 'role': 'admin'}
            return redirect(url_for('admin_dashboard'))
        else:
            session['user'] = {'email': email, 'role': 'user'}
            return redirect(url_for('map_view'))
    return render_template('auth.html')

@app.route('/admin')
def admin_dashboard():
    if 'user' not in session or session['user'].get('role') != 'admin':
        return redirect(url_for('login'))
    return render_template('admin.html', user=session['user'])

@app.route('/logout')
def logout():
    session.pop('user', None)
    return redirect(url_for('login'))

if __name__ == '__main__':
    app.run(debug=True, port=5000)
