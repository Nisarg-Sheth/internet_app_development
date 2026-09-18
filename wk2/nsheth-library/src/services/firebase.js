import { getAuth } from 'firebase/auth'
import db, { app } from '../Firebase/init'

export const auth = getAuth(app)
export { db }
