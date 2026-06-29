import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

function Hello({ name }: { name: string }) {
  return <div>Hello, {name}!</div>
}

describe('test setup smoke', () => {
  it('renders a component', () => {
    render(<Hello name="world" />)
    expect(screen.getByText('Hello, world!')).toBeInTheDocument()
  })
})
