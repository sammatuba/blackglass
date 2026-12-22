import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {expect,it} from 'vitest'
import Storyboard from './Storyboard'
import type {Scene} from './story'

function render(path:Scene[],showMap=true) {
  return renderToStaticMarkup(<MemoryRouter>
    <Storyboard path={path} saved={path} showMap={showMap}/>
  </MemoryRouter>)
}

it('describes a legacy dial differently from a conversation in the overview and inspector',()=>{
  const dial:Scene[]=['note','request','court']
  const interrupted=render(dial)
  expect(interrupted).toContain('aria-label="Callback interrupted, on this route"')
  expect(interrupted).not.toContain('Renz is safe')
  const finished=render([...dial,'family'])
  expect(finished).toContain('aria-label="Renz is safe, on this route"')
  expect(finished).not.toContain('Callback interrupted')
})

it('offers the completed callback as a branch after blocking',()=>{
  const blocked=render(['shift','ticket','pickup','note','request','blocked'],false)
  expect(blocked).toContain('Renz is safe')
  expect(blocked).not.toContain('Callback interrupted')
})
