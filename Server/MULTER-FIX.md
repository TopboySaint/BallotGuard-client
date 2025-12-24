# How to Fix the multer error

You're seeing the error:
```
TypeError: multer is not a function
```

This error occurs because multer is not correctly installed in your project.

## Quick Fix

1. First, try installing multer:
```
cd Server
npm install multer --save
```

2. If that doesn't work, I've created a simplified version of your server code that doesn't rely on multer:
   - Use the file `index-fixed.js` which provides a temporary solution
   - Run the server with: `node index-fixed.js`

## To use the fixed version:

```
cd Server
node index-fixed.js
```

This version will simulate image uploads but not actually save them until you install multer.

## Complete Solution

For full image upload functionality:

1. Stop any running server
2. Install multer: `npm install multer --save`
3. Restart your server with: `node index.js`

## If problems persist:

Try creating a fresh multer implementation by creating a new file with the proper imports:

```javascript
const express = require('express');
const multer = require('multer');
const app = express();

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

app.post('/upload-test', upload.single('testImage'), (req, res) => {
  res.send('Upload test successful');
});

app.listen(3000, () => console.log('Test server running on port 3000'));
```