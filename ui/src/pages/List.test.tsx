/// <reference types="vitest/jsdom" />

import {cleanup, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {withNuqsTestingAdapter} from 'nuqs/adapters/testing'
import {MemoryRouter} from 'react-router-dom'
import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import List from './List'

vi.mock('../App', () => ({API_BASEPATH: 'http://localhost:9099'}))
vi.mock('../components/Navbar', () => ({default: () => null}))
vi.mock('../objectives', () => ({
  useObjectivesList: () => ({response: null, error: null, status: 'success'}),
}))

beforeEach(() => {
  // Node 25 can shadow jsdom's localStorage with an empty object.
  vi.stubGlobal('localStorage', jsdom.window.localStorage)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

const renderList = () =>
  render(
    <MemoryRouter>
      <List />
    </MemoryRouter>,
    {wrapper: withNuqsTestingAdapter()},
  )

it('keeps the Window column hidden after remounting', async () => {
  const user = userEvent.setup()
  const page = renderList()
  const windowHeader = {name: /^Window$/i}

  expect(screen.getByRole('columnheader', windowHeader)).toBeInTheDocument()
  await user.click(screen.getByRole('button', {name: /^Columns$/i}))
  await user.click(await screen.findByRole('menuitemcheckbox', windowHeader))
  expect(screen.queryByRole('columnheader', windowHeader)).not.toBeInTheDocument()

  page.unmount()
  renderList()

  expect(screen.queryByRole('columnheader', windowHeader)).not.toBeInTheDocument()
})
