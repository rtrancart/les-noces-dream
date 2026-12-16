import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { cguPrestataireManquantes } from './cgu.ts'

Deno.test('un prestataire sans CGU acceptées est refusé', () => {
  assertEquals(cguPrestataireManquantes('prestataire', false), true)
})

Deno.test('un futur marié sans CGU acceptées passe le contrôle CGU', () => {
  assertEquals(cguPrestataireManquantes('client', false), false)
})
