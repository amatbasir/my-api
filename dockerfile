# Gunakan image Node.js LTS sebagai base image
FROM node:18-alpine

# Set direktori kerja di dalam kontainer
WORKDIR /app

# Salin file package.json dan package-lock.json
# Ini untuk memastikan dependensi diinstal dengan benar
COPY package*.json ./

# Instal dependensi
RUN npm install

# Salin seluruh kode aplikasi
COPY . .

# Paparkan port yang digunakan aplikasi
EXPOSE 3000

# Jalankan aplikasi saat kontainer dimulai
CMD ["node", "index.js"]
