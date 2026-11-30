import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import ts from "typescript";
function fingerprint(source) {
  const parsed = ts.createSourceFile(
    "finance.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const result = ts.transform(parsed, [
    (context) => {
      const visit = (node) => {
        if (ts.isImportDeclaration(node)) return undefined;
        if (
          ts.isJsxAttribute(node) &&
          node.name.getText(parsed) === "className"
        )
          return undefined;
        // La única rama de carga reemplazada contiene exclusivamente presentación.
        if (
          ts.isIfStatement(node) &&
          node.expression.getText(parsed) === "isLoading"
        )
          return undefined;
        return ts.visitEachChild(node, visit, context);
      };
      return (node) => ts.visitNode(node, visit);
    },
  ]);
  const printed = ts
    .createPrinter({ removeComments: true })
    .printFile(result.transformed[0]);
  result.dispose();
  return crypto.createHash("sha256").update(printed).digest("hex");
}

const expected = {
  "BudgetDashboard.tsx":
    "5139f222f4fa6bf238ff49251f448d0bffcb9c922ccd2a2c0482dcd909ecffe0",
  "MyWalletView.tsx":
    "0f2f7a8d790f5492a584607d09af717c16e9a23cffcf3312c1e21a18d49834df",
  "RegisterExpenseModal.tsx":
    "23b74a28f189f487b977db1e6ab2a08f1b3c9a78f2b7b637b4f41c78d18827a4",
};

for (const [file, value] of Object.entries(expected)) {
  test(`Finanzas: ${file} conserva cálculos, reglas, hooks y callbacks originales`, () => {
    const source = fs.readFileSync(
      new URL("../src/components/budget/" + file, import.meta.url),
      "utf8",
    );
    assert.equal(fingerprint(source), value);
  });
}
// Ejecuta el constructor original sin iniciar Express/Supabase ni escribir configuración.
const serverSource = fs.readFileSync(
  new URL("../../backend/src/domain/groups/groups.service.ts", import.meta.url),
  "utf8",
);
const ast = ts.createSourceFile(
  "groups.ts",
  serverSource,
  ts.ScriptTarget.Latest,
  true,
);
const node = ast.statements.find(
  (n) =>
    ts.isVariableStatement(n) &&
    n.declarationList.declarations.some(
      (d) => d.name.getText(ast) === "getFrontendJoinLink",
    ),
);
assert.ok(node);
const { outputText } = ts.transpileModule(
  node.getText(ast) + "\nexport {getFrontendJoinLink}",
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
);
const { getFrontendJoinLink } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
);
for (const origin of [
  "http://localhost:5173",
  "https://ithera-theta.vercel.app",
]) {
  test(
    "Invitaciones: constructor existente usa configuración " +
      origin +
      " y conserva token",
    () => {
      const prior = process.env.FRONTEND_URL;
      try {
        process.env.FRONTEND_URL = origin;
        const result = new URL(getFrontendJoinLink("EXACTCode", "Exact+/=&%"));
        assert.equal(result.origin, origin);
        assert.equal(result.pathname, "/join-group");
        assert.equal(result.searchParams.get("code"), "EXACTCode");
        assert.equal(result.searchParams.get("token"), "Exact+/=&%");
      } finally {
        if (prior === undefined) delete process.env.FRONTEND_URL;
        else process.env.FRONTEND_URL = prior;
      }
    },
  );
}
test("Invitaciones: fallback local existente no agrega un token ausente", () => {
  const prior = process.env.FRONTEND_URL;
  try {
    delete process.env.FRONTEND_URL;
    const url = new URL(getFrontendJoinLink("EXACTCode"));
    assert.equal(url.origin, "http://localhost:5173");
    assert.equal(url.searchParams.has("token"), false);
  } finally {
    if (prior === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = prior;
  }
});
