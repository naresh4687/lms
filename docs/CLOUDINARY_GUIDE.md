# Cloudinary Setup Guide

Cloudinary is used for hosting course materials, images, and other media assets. Follow these steps to configure it.

## 1. Create an Account
Sign up for a free account at [Cloudinary](https://cloudinary.com/users/register/free).

## 2. Obtain API Keys
1. Log in to your Cloudinary Dashboard.
2. Find the **Account Details** section.
3. You will need:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

## 3. Update Environment Variables
Add the credentials to your `backend/.env` file:

```env
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

## 4. How it works in the App
- When a user uploads a file (e.g., a lesson material), the backend uses `multer` to temporarily store the file.
- The `cloudinary` SDK then uploads this file to your Cloudinary storage.
- The resulting secure URL is stored in the MongoDB database.

## 5. Testing Uploads
- Navigate to the **Course Management** section in the app.
- Try creating a new course and uploading a thumbnail or a PDF material.
- If successful, you should see the file appearing in your **Media Library** on the Cloudinary website.

## Troubleshooting Cloudinary
- **Invalid API Key**: Double-check your credentials in the `.env` file.
- **Large File Size**: Free accounts have limits on file sizes. Ensure your uploads are within the allowed limits.
- **Network Issues**: Ensure your server has internet access to communicate with Cloudinary's API.
