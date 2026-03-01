const express = require('express')
const fs = require('fs')
const path = require('path')
const app = express()

// Middlewares
app.use(express.json())

// Servir el archivo HTML (index.html) en la ruta raíz
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'))
})

// Función auxiliar para leer el repertorio
const getRepertorio = () => {
  const data = fs.readFileSync('repertorio.json', 'utf-8')
  return JSON.parse(data)
}

// Función auxiliar para guardar el repertorio
const saveRepertorio = (data) => {
  fs.writeFileSync('repertorio.json', JSON.stringify(data, null, 2))
}

// GET /canciones - Devuelve todas las canciones
app.get('/canciones', (req, res) => {
  try {
    const canciones = getRepertorio()
    res.json(canciones)
  } catch (error) {
    res.status(500).json({ error: 'Error al leer el repertorio' })
  }
})

// POST /canciones - Agrega una nueva canción
app.post('/canciones', (req, res) => {
  try {
    const { id, titulo, artista, tono } = req.body

    if (!titulo || !artista || !tono) {
      return res.status(400).json({ error: 'Faltan datos: titulo, artista y tono son requeridos' })
    }

    const canciones = getRepertorio()
    const nuevaCancion = { id, titulo, artista, tono }
    canciones.push(nuevaCancion)
    saveRepertorio(canciones)

    res.status(201).json(nuevaCancion)
  } catch (error) {
    res.status(500).json({ error: 'Error al agregar la canción' })
  }
})

// PUT /canciones/:id - Edita una canción existente
app.put('/canciones/:id', (req, res) => {
  try {
    const { id } = req.params
    const { titulo, artista, tono } = req.body

    let canciones = getRepertorio()
    const index = canciones.findIndex(c => String(c.id) === String(id))

    if (index === -1) {
      return res.status(404).json({ error: 'Canción no encontrada' })
    }

    canciones[index] = { ...canciones[index], titulo, artista, tono }
    saveRepertorio(canciones)

    res.json(canciones[index])
  } catch (error) {
    res.status(500).json({ error: 'Error al editar la canción' })
  }
})

// DELETE /canciones/:id - Elimina una canción
app.delete('/canciones/:id', (req, res) => {
  try {
    const { id } = req.params

    let canciones = getRepertorio()
    const index = canciones.findIndex(c => String(c.id) === String(id))

    if (index === -1) {
      return res.status(404).json({ error: 'Canción no encontrada' })
    }

    const eliminada = canciones[index]
    canciones = canciones.filter(c => String(c.id) !== String(id))
    saveRepertorio(canciones)

    res.json({ mensaje: `Canción "${eliminada.titulo}" eliminada con éxito` })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la canción' })
  }
})

// Levantar el servidor
const PORT = 3000
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})