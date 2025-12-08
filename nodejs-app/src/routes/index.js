import { Router } from 'express'
import imageRoutes from './imageRoutes.js'
import promptRoutes from './promptRoutes.js'

const router = Router()

router.use('/api', imageRoutes)
router.use('/api', promptRoutes)

export default router
