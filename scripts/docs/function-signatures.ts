import path from 'node:path'
import * as ts from '@typescript/typescript6'
import { contracts, type OperationContract } from './operation-contract'

const namedInputs: Record<string, string> = {
  'common.checkUserIdUsage': 'CheckUserIdUsageInput',
  'kakao.checkSenderNumberRegistration': 'CheckSenderNumberRegistrationInput',
  'message.checkSenderNumber': 'CheckSenderNumberInput',
}

export function readOperations(root: string, rows: OperationContract[] = contracts, entry = 'index') {
  const services = [...new Set(rows.map((r) => r.service))]
  const source = (dir: string, file: string) => path.join(root, 'packages/popbill/src/services', dir, file + '.ts')
  const program = ts.createProgram(
    services.map((d) => source(d, entry)),
    {
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ESNext,
      types: [],
      noLib: true,
      skipLibCheck: true,
    }
  )
  const checker = program.getTypeChecker()
  const exportsOf = (file: string) => {
    const unit = program.getSourceFile(file)
    const symbol = unit && checker.getSymbolAtLocation(unit)
    if (!symbol) throw new Error('Missing public module ' + file)
    return checker.getExportsOfModule(symbol).map((s) => ({ name: s.name, symbol: s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s }))
  }
  return new Map(
    services.map((service) => {
      const items = rows.filter((r) => r.service === service)
      const methods = exportsOf(source(service, entry)).filter((e) => e.symbol.flags & ts.SymbolFlags.Function)
      const extras = methods.filter((m) => !items.some((i) => i.method === m.name))
      if (extras.length) throw new Error('Unexpected public function ' + service + '.' + extras[0]!.name)
      return [
        service,
        items.map((row) => {
          const name = row.method,
            key = service + '.' + name
          const local = exportsOf(source(service, 'operations/' + row.slug))
          const publicSymbol = methods.find((m) => m.name === name)?.symbol
          const decl = publicSymbol?.valueDeclaration
          if (!decl || !ts.isFunctionDeclaration(decl) || local.length !== 1 || local[0]?.name !== name || local[0].symbol !== publicSymbol)
            throw new Error('Inconsistent entry ' + key)
          const signature = checker.getSignatureFromDeclaration(decl)
          if (!signature || decl.parameters.length !== 3 || checker.getTypeOfSymbolAtLocation(publicSymbol, decl).getCallSignatures().length !== 1)
            throw new Error('Ambiguous signature ' + key)
          const strip = (t: string) => t.replace(/\b\w+\./g, '')
          const [client, request, options] = decl.parameters.map((p) => ({
            name: p.name.getText(),
            optional: Boolean(p.questionToken),
            typeText: strip(p.type?.getText() ?? ''),
          }))
          const returnTypeText = strip(decl.type?.getText() ?? '')
          if (
            !client ||
            !options ||
            !request ||
            client.typeText !== 'PopbillClient' ||
            client.optional ||
            request.optional ||
            !options.optional ||
            options.typeText !== 'PopbillCallOptions' ||
            request.typeText !== (namedInputs[key] ?? strip(row.input)) ||
            returnTypeText !== 'Promise<' + strip(row.output) + '>'
          )
            throw new Error('Inconsistent signature ' + key + ' ' + request?.typeText + ' -> ' + returnTypeText)
          const summary = ts.displayPartsToString(publicSymbol.getDocumentationComment(checker))
          const call =
            name +
            '(' +
            [client, request, options].map((p) => p.name + (p.optional ? '?' : '') + ': ' + p.typeText).join(', ') +
            '): ' +
            returnTypeText
          const info = { parameters: [request], returnTypeText, promiseReturnType: strip(row.output), signature: call }
          return {
            name,
            summary,
            path: '@connextable/popbill/' + service + '/' + row.slug,
            compatMethodNames: row.requests,
            compatMethodName: row.requests[0]!,
            ...info,
            overloads: [info],
          }
        }),
      ]
    })
  )
}
