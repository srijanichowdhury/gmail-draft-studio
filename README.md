# Postroom
A browser-based Gmail draft studio. Select a template, edit the subject and body, choose a Gmail account, and create a single draft addressed to everyone in To, Cc, and Bcc. Review and send from Gmail. Templates persist on this device.

## Run locally
Run `python3 -m http.server 8080 --bind 127.0.0.1` in this folder and open http://localhost:8080.

## Connect Gmail
Enable the Gmail API in a Google Cloud project. Configure the OAuth consent screen and add your Gmail address as a test user if the project is in testing. Create a Web application OAuth client and authorize the exact JavaScript origin where you serve Postroom, such as http://localhost:8080. On GitHub Pages use the HTTPS origin without the repository path. Postroom includes a public client ID for its configured origins. Select **Choose sender** and choose your account. Access tokens stay in memory. To change the OAuth client, open **Connection settings**.

## Host
Publish the root of the main branch with GitHub Pages. The app uses static HTML, CSS, and JavaScript with relative asset paths.
