import { request } from './client'

const SVE = { page: 0, size: 1000 }

export const login = (email, lozinka) =>
  request('/api/auth/login', { method: 'POST', body: { email, lozinka } })

export const getIspiti = () => request('/api/ispiti/all')

export const getPredmeti = () => request('/api/predmeti/all')

export const getIspitniRokovi = () => request('/api/ispitni-rokovi/all')

export const getTerminiZaIspit = (ispitId, signal) =>
  request(`/api/termini/ispit/${ispitId}`, { params: SVE, signal }).then((p) => p?.content ?? [])

export const getGrupeZaTermin = (terminId, signal) =>
  request(`/api/grupe/termin/${terminId}`, { params: SVE, signal }).then((p) => p?.content ?? [])

export const getMonitoring = ({ ispitId, grupaId, status }, signal) =>
  request('/api/monitoring', { params: { ispitId, grupaId, status }, signal })

export const getSviTermini = () => request('/api/termini/all')
