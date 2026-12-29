import defaultMdxComponents from 'fumadocs-ui/mdx'
import type { MDXComponents } from 'mdx/types'
import { ComponentDirectory } from './component-directory'
import { DocsOverview } from './docs-overview'
import { InstallCommand } from './install-command'
import { WorkbenchPreview } from './workbench-preview'

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    DocsOverview,
    ComponentDirectory,
    InstallCommand,
    WorkbenchPreview,
    ...components,
  } satisfies MDXComponents
}

export const useMDXComponents = getMDXComponents

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}
