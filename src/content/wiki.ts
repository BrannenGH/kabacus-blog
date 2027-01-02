export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: readonly string[] }
  | { type: "ol"; items: readonly string[] }
  | { type: "code"; text: string }
  | { type: "table"; columns: readonly string[]; rows: readonly (readonly string[])[] }
  | { type: "links"; slugs: readonly string[] }
  | { type: "image"; src: string; alt: string; caption: string; width: number; height: number };

export interface Article {
  slug: string;
  title: string;
  summary: string;
  group: string;
  blocks: readonly Block[];
}

const p = (text: string): Block => ({ type: "p", text });
const h2 = (text: string): Block => ({ type: "h2", text });
const ul = (...items: string[]): Block => ({ type: "ul", items });
const ol = (...items: string[]): Block => ({ type: "ol", items });
const code = (text: string): Block => ({ type: "code", text });

export const groups = ["Start here", "Everyday use", "Beyond the window", "Reference", "Running a server"] as const;

export const articles: readonly Article[] = [
{
  "slug": "transaction-import",
  "title": "Import bank and credit card transactions",
  "summary": "Planned statement import from OFX, QFX, CSV and SimpleFIN, with a review and duplicate detection.",
  "group": "Everyday use",
  "blocks": [
    {
      "type": "p",
      "text": "Kabacus imports statement files and SimpleFIN transactions. To see if your version has this function, read its help."
    },
    {
      "type": "h2",
      "text": "A1. Goal and scope"
    },
    {
      "type": "p",
      "text": "People put their bank and credit card activity into the books without typing it. Kabacus does not make a second copy of a transaction that is already in the books."
    },
    {
      "type": "p",
      "text": "In the first release"
    },
    {
      "type": "ul",
      "items": [
        "Import a statement file into one account that you select: OFX/QFX and CSV.",
        "Import from SimpleFIN: connect one time, and link remote accounts to accounts in the books. Then review the first import. While the app is open, Kabacus looks for new transactions automatically.",
        "It works for books in a local .kabacus file. The file keeps the access, so each app that opens the file can sync.",
        "It works on a server for many people. Each person has their own access, and no other person can see or use it.",
        "Target accounts: bank accounts (kind money) and credit cards (kind revolving-debt).",
        "Kabacus puts all imported transactions in expenses:uncategorized, for money in and for money out.",
        "Kabacus removes duplicates of earlier imports and of transactions that you entered by hand.",
        "It is available in the KDE app, the web app, kabacus-cli, the HTTP API and MCP, for local books and server books."
      ]
    },
    {
      "type": "p",
      "text": "Not in the first release (see A10): categorization rules, payee cleanup, transfer matching, pending transactions, scheduling on the server without an app, investments, loans, QIF/CAMT/MT940, and more than one SimpleFIN access for each person in a set of books."
    },
    {
      "type": "h2",
      "text": "A2. Terms"
    },
    {
      "type": "ul",
      "items": [
        "Source: where rows come from. This is an OFX file, a CSV file or a SimpleFIN account.",
        "Row: one transaction from the bank, after Kabacus reads it: {import_id, date, amount, description}.",
        "Amount sign: the change in the balance of the account, from the side of the holder. Money into a bank account is positive. A card purchase is negative (you owe more). A card payment or refund is positive. OFX and SimpleFIN already use this sign (\"positive numbers indicate money being deposited into the account\"). Kabacus maps CSV to it.",
        "Import id: a string that identifies a row in its target account (A5.1).",
        "Target: the account in the books into which Kabacus imports a source.",
        "Access: the SimpleFIN Access URL that one person claimed for one set of books (A7.2)."
      ]
    },
    {
      "type": "h2",
      "text": "A3. What Kabacus makes from an imported row"
    },
    {
      "type": "p",
      "text": "Each new row becomes one balanced transaction. Its date is the posted date of the row, its status is cleared, its description is as in A3.3, and it has the tag import-id."
    },
    {
      "type": "h2",
      "text": "A3.1 Bank account (kind money)"
    },
    {
      "type": "p",
      "text": "For a row with the amount a into assets:bank:checking:"
    },
    {
      "type": "table",
      "columns": [
        "Account",
        "Amount"
      ],
      "rows": [
        [
          "assets:bank:checking",
          "a"
        ],
        [
          "expenses:uncategorized",
          "−a"
        ]
      ]
    },
    {
      "type": "p",
      "text": "The posting goes to the money account (free money). It never goes to a fund or reserve below the money account."
    },
    {
      "type": "h2",
      "text": "A3.2 Credit card (kind revolving-debt)"
    },
    {
      "type": "p",
      "text": "Each transaction on a card also moves the reserve of the card. A row with the amount a is a purchase of p = −a from free money. This is the same as what record_card_purchase with source: \"free\" writes:"
    },
    {
      "type": "table",
      "columns": [
        "Account",
        "Amount"
      ],
      "rows": [
        [
          "expenses:uncategorized",
          "p"
        ],
        [
          "the card",
          "−p"
        ],
        [
          "the home account of the reserve (free money)",
          "−p"
        ],
        [
          "the reserve of the card",
          "p"
        ]
      ]
    },
    {
      "type": "p",
      "text": "A payment or refund on the card has a negative p, and the same four lines with opposite signs."
    },
    {
      "type": "p",
      "text": "Thus, the reserves stay correct without transfer matching. If a card payment shows in two feeds, Kabacus imports it as two transactions. Together, they have the same result as pay_card: the card increases, the reserve decreases, nothing stays in uncategorized and free money does not change."
    },
    {
      "type": "p",
      "text": "If a card has no reserve account, Kabacus refuses the import. The error gives the name of the reserve that you must make. Kabacus imports nothing for that account."
    },
    {
      "type": "h2",
      "text": "A3.3 Description"
    },
    {
      "type": "p",
      "text": "Descriptions use the Payee | memo format of the books."
    },
    {
      "type": "ul",
      "items": [
        "SimpleFIN: the protocol requires only description. The Bridge also sends payee and memo (A7.1). The payee is payee if it is present. If not, the payee is description. The memo is description if Kabacus used payee and the two are different. If not, the memo is empty. In the first release, Kabacus ignores the raw memo of the bank and all data outside the protocol (mcc, extra).",
        "OFX: the payee comes from NAME (or PAYEE/NAME). The memo comes from MEMO if MEMO adds text that is not in the name.",
        "CSV: the payee comes from the mapped description columns, with a space between them. There is no memo."
      ]
    },
    {
      "type": "p",
      "text": "Kabacus removes extra spaces and control characters. If the bank text has  |  in it, Kabacus replaces it with  /  so that it is not read as the separator. An empty payee becomes the display name of the account."
    },
    {
      "type": "h2",
      "text": "A3.4 Refusals"
    },
    {
      "type": "ul",
      "items": [
        "An incorrect currency code or a SimpleFIN custom currency URL gives unsupported_currency. Kabacus never opens the URL.",
        "If an amount has more decimal places than the commodity accepts, it is a row error. An OFX or SimpleFIN amount with more than one sign is also a row error. A row error stops all of the import.",
        "Kabacus skips a row with a zero amount and reports it.",
        "Choose a real asset or liability account. You can import into a wallet, brokerage or loan. Kabacus refuses funds, card reserves and other synthetic accounts."
      ]
    },
    {
      "type": "h2",
      "text": "A4. The import operation"
    },
    {
      "type": "p",
      "text": "Files and SimpleFIN sync use one operation. It follows the usual write contract. SimpleFIN, OFX and QFX use the currency from the source for matching, postings and balance checks. The review shows the currency code. Kabacus ignores upper case and lower case in currency codes. For bank imports, Kabacus reads $ as USD, € as EUR and £ as GBP. If the books declare more than one symbol for the same currency, the import uses the symbol of the target account, if the account uses only one. If not, it uses the declared currency code. Existing postings and declarations keep their symbols. For a new currency, the preview shows a warning. To save, approve that symbol with approve_commodity, or set commodity to an existing name. For example, map UDS to USD if the bank made a mistake. The mapping changes the unit only. Kabacus does not convert amounts. For CSV, set mapping.commodity to one declared name or mapping.commodity_column to the zero-based column number. Every row must name a declared unit. Use one signed amount per row. A fee needs its own row. Review the amount and unit of each row before you import."
    },
    {
      "type": "ul",
      "items": [
        "head is necessary. If the head is old, you get a conflict.",
        "By default, dry_run is true. A dry run does the same reading, matching and ledger validation as a commit, but writes nothing.",
        "A commit is one store revision for all of the import. It records the caller, the audit kind import, and a summary, for example import: 37 added, 4 matched (Everyday Checking, OFX).",
        "All or nothing: if there is an error, Kabacus writes nothing.",
        "If an import has nothing to add and nothing to match, Kabacus writes no revision and tells you.",
        "Role: ledger-write. Matching (A5.2) edits tags and status in place through the usual edit path. It is not a rewrite.",
        "Limits: 5 MB for each file and 5,000 rows for each import. Kabacus refuses an import that is larger (import_too_large). You can change the two limits on the server."
      ]
    },
    {
      "type": "p",
      "text": "Result (the same for a dry run and a commit):"
    },
    {
      "type": "code",
      "text": "{\n  \"head\": \"...\", \"dry_run\": true,\n  \"account\": \"assets:bank:checking\",\n  \"source\": {\"format\": \"ofx\", \"account_hint\": \"…6042\", \"currency\": \"USD\", \"from\": \"2026-09-01\", \"to\": \"2026-10-31\"},\n  \"counts\": {\"new\": 37, \"matched\": 4, \"duplicate\": 112, \"skipped\": 2, \"error\": 0},\n  \"rows\": [\n    {\"import_id\": \"ofx:20261014-0031\", \"date\": \"2026-10-14\", \"amount\": \"-62.18\",\n     \"description\": \"Corner Market\", \"outcome\": \"new\", \"transaction\": 5121},\n    {\"import_id\": \"ofx:20261015-0007\", \"date\": \"2026-10-15\", \"amount\": \"-18.40\",\n     \"description\": \"Harbor Street Cafe\", \"outcome\": \"matched\", \"transaction\": 5088,\n     \"candidates\": [5088]}\n  ],\n  \"balance_check\": {\"date\": \"2026-10-31\", \"reported\": \"2413.07\", \"books\": \"2413.07\", \"difference\": \"0.00\"},\n  \"warnings\": []\n}"
    },
    {
      "type": "ul",
      "items": [
        "outcome is new, matched, duplicate, skipped or error. transaction is the id that Kabacus made or matched. For new rows in a dry run, there is no id.",
        "rows comes in pages, as other large reads do (limit, cursor). Duplicate rows are not included if include_duplicates is not true. counts always includes all rows.",
        "balance_check shows when the source gives a balance (OFX LEDGERBAL, SimpleFIN balance and balance-date, or an optional CSV balance column). books is the balance of the target at the end of that date after the import. For a money account, it is inclusive, as in reconcile. Kabacus reports a difference, but it does not stop the import and it writes no assertion. Reconcile is the tool to remove the difference."
      ]
    },
    {
      "type": "p",
      "text": "Options"
    },
    {
      "type": "ul",
      "items": [
        "since (date): Kabacus skips rows with a posted date before it. Default: none for a file. For SimpleFIN, see A7.4.",
        "decisions: changes for each row from the review step, [{import_id, action, transaction?}]. action is add (import as new, also if Kabacus found a match), skip, or match (with the transaction to match). A decision for an unknown row or a transaction that is not eligible is an error. A match decision for a row with a zero amount or a row before the start date is also an error."
      ]
    },
    {
      "type": "p",
      "text": "A commit must have the head of its preview. Thus, the same content and decisions always give the result of the preview."
    },
    {
      "type": "h2",
      "text": "A5. Duplicate removal"
    },
    {
      "type": "h2",
      "text": "A5.1 Import ids"
    },
    {
      "type": "p",
      "text": "Each imported or matched transaction has a tag import-id: <value>. A transaction can have more than one tag, one for each source that reported it."
    },
    {
      "type": "table",
      "columns": [
        "Source",
        "Value"
      ],
      "rows": [
        [
          "SimpleFIN",
          "simplefin:<transaction id> (the protocol makes sure that an account never uses the same id two times)"
        ],
        [
          "OFX",
          "ofx:<FITID>"
        ],
        [
          "CSV with an id column",
          "csv:<id>"
        ],
        [
          "CSV without an id column",
          "csv:<hash> of the posted date, the exact amount, the normalized description and the occurrence number of the row among identical rows in the file. Thus, two identical coffees on one day stay two transactions."
        ]
      ]
    },
    {
      "type": "p",
      "text": "Kabacus compares IDs in the target account. For SimpleFIN, it also checks the server, the Connection and the remote account. Thus, two bank feeds can use the same ID. A transaction ID must have one or more characters that are not spaces. Kabacus percent-encodes outside IDs before it stores them in tags. Rows in the same import with the same ID must have the same posted date and amount."
    },
    {
      "type": "h2",
      "text": "A5.2 Outcomes, in their order"
    },
    {
      "type": "p",
      "text": "For each row:"
    },
    {
      "type": "ol",
      "items": [
        "Duplicate. A transaction already has this import ID for the target account. For SimpleFIN, it must also be the same linked feed. Kabacus does nothing.",
        "Matched. Kabacus adds the real postings in the statement currency to the target account and to each fund or card reserve that has this account as its physical home. The total must be equal to the row amount. The transaction must also have a real posting outside that physical home in the same currency. This removes internal reserve movements. Kabacus does not match voided entries or their reversals. For each target account, a transaction can match one row from each kind of source (SimpleFIN, OFX or CSV). Thus, the two sides of a transfer between linked accounts can match the same transaction."
      ]
    },
    {
      "type": "p",
      "text": "If there is more than one candidate, Kabacus selects the nearest date, and then the lowest id. The review step shows all candidates in candidates, so that you can choose. A match adds the `import-id` tag and sets the status to cleared. It changes nothing more: not the amount, the date, the account or the description. The category stays as the person entered it."
    },
    {
      "type": "ol",
      "items": [
        "New. If the row is not a duplicate or a match, it becomes a transaction as in A3."
      ]
    },
    {
      "type": "p",
      "text": "For SimpleFIN transfers between bank or credit card accounts, including card payments, the transaction date can be a maximum of 30 calendar days before or after the date of the bank row. For other matches, the date can be 5 days before to 1 day after. The same limits apply to suggested matches and manual matches."
    },
    {
      "type": "h2",
      "text": "A5.3 Rules that must always be true"
    },
    {
      "type": "p",
      "text": "If two rows from the same kind of source can match the same transaction on the same account, the first match gets it for that account."
    },
    {
      "type": "ul",
      "items": [
        "If you import the same source two times, the second import reports only duplicates and writes no revision.",
        "If you import date ranges that overlap, in any order, the books are the same as when you import all the dates one time.",
        "A match never changes a balance.",
        "After each import, the balance of the target changes by the sum of the amounts of the new rows. For each card, the difference between what it owes and its reserve does not change. Cash on Hand is still equal to money minus funds, as the funds chapter defines."
      ]
    },
    {
      "type": "h2",
      "text": "A6. File import"
    },
    {
      "type": "h2",
      "text": "A6.1 OFX / QFX"
    },
    {
      "type": "ul",
      "items": [
        "OFX 1.x (SGML) and 2.x (XML, also files without an XML declaration). Bank statements (BANKMSGSRSV1) and credit card statements (CREDITCARDMSGSRSV1).",
        "For each STMTTRN: DTPOSTED → date (the date as written, without the time zone offset), TRNAMT → amount, FITID → id, NAME/PAYEE/MEMO → description. A timestamp that is not correct is a row error.",
        "CURDEF → currency for the import. LEDGERBAL → balance check.",
        "If a file has more than one statement, the result shows them (account_hint, type, row count). The request tells which one to use (statement index). You must select exactly one to import.",
        "The preview also warns you in these cases: a credit card statement goes into a bank account or the opposite, or the account number in the file is different from the last import into this account. Kabacus keeps the last four characters of the account as a declaration tag (import-account: ofx:…6042). It never stores the full number."
      ]
    },
    {
      "type": "h2",
      "text": "A6.2 CSV"
    },
    {
      "type": "p",
      "text": "The request has the mapping. The apps keep the last mapping for each account in their own settings."
    },
    {
      "type": "ul",
      "items": [
        "Kabacus finds commas, semicolons and tabs as delimiters. It uses known column names to find the delimiter and the header, also in an export that has only a header row. It reads UTF-8 with or without a BOM. If this does not work, it reads Windows-1252.",
        "Mapping: the date column and date_format, one or more description columns, and the amounts. For the amounts, use one signed amount column with an optional invert, or a debit/credit pair. Many card exports show purchases as positive, so use invert for them. Optional: id and balance columns, and skip_rows. A file without transaction rows also needs a full mapping to import.",
        "Kabacus finds the date format only when all rows agree on one format. If the dates are ambiguous (03/04/2026), Kabacus refuses the file until you give the format.",
        "Kabacus reads amounts exactly: thousands separators, a decimal comma, parentheses or a minus at the end for negative amounts, and currency symbols. It never uses floating point. If Kabacus cannot read a value, it is a row error that gives the line and the column.",
        "A dry run without a mapping gives the columns that Kabacus found, a possible mapping and the first rows. Thus, a UI or an agent can confirm the mapping."
      ]
    },
    {
      "type": "h2",
      "text": "A6.3 Transport"
    },
    {
      "type": "p",
      "text": "The content of the file is in the request (content as text, or content_base64). Kabacus reads it, but never stores it. The audit entry records the format, the file name if you give it, the row counts and the date range. It does not record the content."
    },
    {
      "type": "h2",
      "text": "A7. SimpleFIN"
    },
    {
      "type": "h2",
      "text": "A7.1 The protocol (version 2.0.0-draft)"
    },
    {
      "type": "p",
      "text": "There are three parties: the person, the application (Kabacus) and a SimpleFIN server. Most people use the SimpleFIN Bridge as the server. A bank can also have its own server. A server has a root URL with four endpoints."
    },
    {
      "type": "p",
      "text": "How to get access"
    },
    {
      "type": "ol",
      "items": [
        "The person goes to the /create page of the server (for the Bridge, https://bridge.simplefin.org/simplefin/create) and gets a SimpleFIN Token. The Bridge calls it a setup token. It is a Base64-encoded URL to POST /claim/:token on the server.",
        "The application decodes it and sends POST to that URL with an empty body. The example of the Bridge sends Content-Length: 0. The response body is the Access URL. This is the server root with HTTP Basic credentials in it (https://user:password@host/simplefin).",
        "The token works one time. A 403 on claim means that the token does not exist or was already claimed. This \"could mean that the user's transaction information has been compromised\"."
      ]
    },
    {
      "type": "p",
      "text": "To read data, use `GET {root}/accounts` with the Basic authentication from the Access URL."
    },
    {
      "type": "table",
      "columns": [
        "Parameter",
        "Meaning"
      ],
      "rows": [
        [
          "version",
          "2 for this protocol version. If it is not sent, the server uses its default. Thus, always send it."
        ],
        [
          "start-date",
          "Unix seconds. Only transactions on or after this time."
        ],
        [
          "end-date",
          "Unix seconds. Only transactions before this time (not included)."
        ],
        [
          "pending",
          "pending=1 includes pending transactions, if the server supports this. It is off by default."
        ],
        [
          "account",
          "Only this account id. You can send it more than one time."
        ],
        [
          "balances-only",
          "balances-only=1 gives no transactions."
        ]
      ]
    },
    {
      "type": "p",
      "text": "Responses: 200 with an Account Set. 402 means that payment is necessary. 403 means that authentication failed (the access was revoked, or the credentials are not correct)."
    },
    {
      "type": "p",
      "text": "`GET {root}/info` gives {\"versions\": [...]}, the protocol version prefixes that the server supports. The protocol is a draft, so a server that reports 2 \"may not yet support all things from the draft\"."
    },
    {
      "type": "p",
      "text": "Account Set"
    },
    {
      "type": "table",
      "columns": [
        "Field",
        "Notes"
      ],
      "rows": [
        [
          "errlist",
          "Necessary. An array of Errors (see below)."
        ],
        [
          "errors",
          "An old array of strings from version 1. The guide of the Bridge says that rate-limit warnings show there."
        ],
        [
          "connections",
          "Necessary. An array of Connections."
        ],
        [
          "accounts",
          "Necessary. An array of Accounts."
        ]
      ]
    },
    {
      "type": "p",
      "text": "Connection: one login at one institution. conn_id (necessary), name (necessary, a friendly name that includes the name of the institution), org_id (necessary, unique on each server), org_url (optional), sfin_url (necessary). The samples of the protocol and the Bridge also send org_name. The attribute table does not show it, so it is optional."
    },
    {
      "type": "p",
      "text": "Account: id (necessary, unique only in its Connection), name, conn_id, currency (an ISO 4217 code, or a URL for a custom currency), balance (a numeric string), available-balance (optional), balance-date (Unix seconds), transactions (optional, in the order of posted), extra (optional)."
    },
    {
      "type": "p",
      "text": "Transaction: id (necessary, never used again in an account), posted (Unix seconds, necessary, can be 0 while pending), amount (a numeric string, positive is money into the account), description (necessary), transacted_at (optional), pending (optional boolean, default false), extra (optional)."
    },
    {
      "type": "p",
      "text": "Error: code, msg (text that you can show to the person), and conn_id or account_id when the error is about one of them. A code is prefix.subcode. Kabacus reads an unknown subcode as its prefix only."
    },
    {
      "type": "table",
      "columns": [
        "Code",
        "Meaning"
      ],
      "rows": [
        [
          "gen.",
          "General error"
        ],
        [
          "gen.api",
          "The API is used incorrectly. This is for the developer, not for the person."
        ],
        [
          "gen.auth",
          "Authentication to the SimpleFIN server failed"
        ],
        [
          "con.",
          "An error on a Connection (has conn_id)"
        ],
        [
          "con.auth",
          "The person must sign in to the connection again"
        ],
        [
          "act.",
          "An error on an account (has account_id)"
        ],
        [
          "act.failed",
          "Kabacus could not get the account data. Try again later."
        ],
        [
          "act.missingdata",
          "The list of transactions is not complete. Try again later."
        ]
      ]
    },
    {
      "type": "p",
      "text": "What the protocol requires of an application: Handle a 403 on claim, and tell the person that the token can be compromised, so that they can disable it. Send requests only over HTTPS, and verify certificates. Keep the Access URL as safe as the financial data of the person, or safer. Handle a 403 from /accounts. Show the errors from /accounts to the person, after you remove unsafe content. (Recommended: handle custom currencies.)"
    },
    {
      "type": "p",
      "text": "Limits and advice of the SimpleFIN Bridge (from its developer guide)"
    },
    {
      "type": "ul",
      "items": [
        "It is for daily updates: a maximum of 24 requests each day, with a small extra allowance for setup. The allowance fills again during the day. Requests for all accounts and requests for one account (?account=) have separate quotas.",
        "If you go over the limit, the response first adds warnings to its errors array. If you go further, the access is disabled.",
        "The range between start-date and end-date has a maximum of 90 days for each request. The quantity of history is different for each institution.",
        "Let the fetch windows overlap by approximately 5 days, so that no transaction is missed.",
        "Scheduled fetches must start at a random minute, not at the start of the hour.",
        "A mailing list announces API changes."
      ]
    },
    {
      "type": "p",
      "text": "What the Bridge did in a test (beta-bridge.simplefin.org, demo token, 2026-11-10). If this is different from the protocol text, build for what the Bridge does, and also accept what the protocol says."
    },
    {
      "type": "ul",
      "items": [
        "GET /simplefin/info gave {\"versions\":[\"1.0\"]}, but ?version=2 gave the version-2 shape. Thus, you cannot use `/info` to find if the server supports version 2.",
        "Without version, /accounts gave the version-1 shape (errors strings, an org object on each account, no connections). With version=2, it gave errlist, connections and conn_id. Always send version=2.",
        "Transactions had fields at the top level that the protocol does not show: payee, memo, transacted_at and mcc. Example: {\"id\":\"1792714294\",\"posted\":1792714294,\"amount\":\"-110.00\",\"description\":\"Fishing bait\",\"payee\":\"John's Fishin Shack\",\"memo\":\"JOHNS FISHIN SHACK BAIT\",\"transacted_at\":1792714294,\"mcc\":\"5812\"}.",
        "Accounts had a holdings array (investment positions, empty for bank accounts).",
        "Account ids were free text with spaces (\"Demo Checking\"), and two accounts used the same transaction ids. Ids must have the scope that A5.1 and A7.3 give, and Kabacus must encode them.",
        "The Bridge did not refuse a request for more than 90 days. It gave 200, decreased the range, and added {\"code\":\"gen.api\",\"msg\":\"Requested date range exceeds limit of 90 days and was capped.\"} to errlist. Thus, an errlist entry on a 200 is a warning, also with a gen. code.",
        "Incorrect credentials gave 403 with a JSON body {\"errlist\":[{\"code\":\"gen.auth\",\"msg\":\"Forbidden\"}],\"accounts\":[],\"connections\":[]}.",
        "A second claim of a token gave 403 with a plain-text body.",
        "The claim response is text/plain. Remove spaces at the start and end before you read the Access URL.",
        "Cross-origin requests are permitted. The claim and /accounts sent Access-Control-Allow-Origin with the origin of the caller, and they permitted the Authorization header. Thus, a browser app can send requests to the Bridge directly.",
        "The demo makes its data from the current time, and its transaction ids change between requests. It is good to try the flow by hand. It is not good to test duplicate removal."
      ]
    },
    {
      "type": "h2",
      "text": "A7.2 Access"
    },
    {
      "type": "p",
      "text": "One access for each person in each set of books."
    },
    {
      "type": "ul",
      "items": [
        "A local .kabacus file has one person. Thus, the file has a maximum of one access.",
        "On a server, each member of the books can have their own access. The access of a person belongs only to that person. No other member, no administrator and no route or tool can read it, use it or get the Access URL. Only that person can see if they are connected."
      ]
    },
    {
      "type": "p",
      "text": "Connect. The person pastes the token. Kabacus decodes it, checks the URL (see below), claims it and stores the Access URL (A7.5). It gives the remote accounts, never the URL. If the person is already connected, Kabacus shows a confirmation with a Replace connection button before it claims the new token. This needs ledger-write, because an access is only for imports."
    },
    {
      "type": "ul",
      "items": [
        "If the Bridge asks for payment after the token was claimed, Kabacus keeps the connection. After you pay, select Refresh accounts to get the list of accounts with the saved access.",
        "If the claim gives 403, Kabacus tells the person that the token was already used or is not correct, and that it can be compromised. The person must disable it at their SimpleFIN server and make a new one.",
        "The token decodes to a URL that the supplier of the token selected. The claim URL and the Access URL must use https with verified certificates. They must not resolve to a loopback, private or link-local address. Kabacus does not follow redirects to a different host. On a server, the host must also be on a configured allowlist (default: bridge.simplefin.org, beta-bridge.simplefin.org). The apps show the host and ask before they claim the token."
      ]
    },
    {
      "type": "p",
      "text": "Status. A person can see their own connection: the host, when it was claimed, the Connections that it includes with the warnings from the last fetch, and the number of fetches that stay for today (A7.4)."
    },
    {
      "type": "p",
      "text": "Disconnect. This deletes the access of the person. Links and imported transactions stay. Kabacus tells the person to revoke the access at their SimpleFIN server."
    },
    {
      "type": "p",
      "text": "Removal. Kabacus deletes an access when its person leaves the books, when the user of the person is deleted, and when the books are deleted."
    },
    {
      "type": "p",
      "text": "The Access URL is a credential for all the bank data of the person. No route, tool, log line, error message, audit entry or revision ever has it."
    },
    {
      "type": "h2",
      "text": "A7.3 Link accounts"
    },
    {
      "type": "ul",
      "items": [
        "List remote accounts: Kabacus gets them from the access of the caller with balances-only=1. For each one: the Connection name, the account name, the currency, the balance and date, and the linked account if there is one. errlist comes through as warnings (A7.4). Refresh accounts asks for a new list and uses one request from the daily limit.",
        "Link: one remote account to one money or revolving-debt account, one to one in the two directions. Kabacus stores it on the declaration of the account as the tag simplefin-account: <conn_id>/<account id>. It uses the two parts because an account id is unique only in its Connection. Each part is percent-encoded. Links are a part of the books: they have versions, all members share them, and each copy has them. Linking is a usual write (ledger-write, head, one revision). Unlink removes the tag. The link operation can declare a new bank or credit card account and link it in the same revision. For a new card, Kabacus also declares the configured reserve of the card in that revision.",
        "A person can link only a remote account that their own access shows. Each member with ledger-write can unlink. To change the feed of a card in Settings, set the original feed to Don’t import. Then choose the card on the row of the new feed. When you unlink, the imported transactions stay in their ledger account.",
        "You can link a remote account that has a three-letter currency code or a known currency symbol. Kabacus refuses custom currency URLs.",
        "Sync ignores remote accounts that are not linked, and shows them as \"not imported\".",
        "Shared books. A link tells which remote account feeds an account. It does not tell whose access reads it. When a member syncs, Kabacus syncs the accounts whose link has a Connection in the access of that member. Kabacus does not sync accounts that are linked through the access of a different member, and shows them as \"linked through another member's connection\". If two members can see the same joint account at their bank, only one of them links it. The one-to-one rule refuses the second link, because the two accesses would give different ids for the same transactions."
      ]
    },
    {
      "type": "h2",
      "text": "A7.4 Sync"
    },
    {
      "type": "ul",
      "items": [
        "You can start a manual sync from the apps, MCP or CLI. After the first reviewed import, the apps can also check in the background.",
        "A sync uses the access of the caller. A confirmed import makes one ledger revision that records the caller.",
        "Each sync sends one request for all accounts: GET /accounts?version=2&start-date=…&end-date=…, without pending and without account. Thus, it uses one quota. Kabacus discards rows for accounts that the caller did not link. The review does A4/A5 for each linked account. It gives one result for each account and the warnings.",
        "Window for each account: since, if you give it. If not, from 10 days before the latest imported transaction for that mapping. For a new mapping, the person selects the start date in the review step. The default is the day after the latest balance assertion of the account. If there is none, it is 30 days before today. The start-date of the request is the earliest of these dates, and Kabacus skips rows before the start of each account. Overlap is safe because of import ids.",
        "The window is never more than 90 days. Kabacus refuses a longer window itself, and the message tells you to use a file import for older history. Kabacus does not let the Bridge decrease the window.",
        "Kabacus does not ask for pending transactions. If a row comes with pending: true or posted: 0, Kabacus skips it and counts it.",
        "Date: posted, as a UTC calendar date.",
        "The preview and the commit use the same data. Kabacus keeps a manual fetch in memory for 15 minutes. A dry run gives the snapshot ID for the commit. Only the owner of a snapshot can commit it. When a snapshot expires, or when a background sync changes the saved queue, do the preview again. If a person fetches manually less than 15 minutes after their last fetch, Kabacus can use the same data. To prevent this, send refresh: true.",
        "Automatic sync. After a manual import adds or matches a transaction on a mapping, Kabacus looks for new activity. It does this while the app is active and the person has write access. It looks when you come back to the app, and every 15 minutes while the app is active. An automatic check can fetch only when six hours passed since the last SimpleFIN request on that access, on all devices. It starts at or after the end of the reviewed window, and it looks back a maximum of 90 days. It saves posted transactions for review in the books database, without a ledger revision. Saved transactions stay available after restarts and later fetches. Open the queue to select between possible matches and to confirm the import. When you unlink, Kabacus clears the reviewed window for that mapping.",
        "Request budget. Each access records the times of its recent requests, next to the Access URL. Kabacus refuses a fetch that would be the 21st in 24 hours for that access, and it tells when the next fetch is permitted. This is because the Bridge disables the access if you go over its quota. Each access has its own budget, so one member cannot use the budget of a different member.",
        "Responses",
        "403 from /accounts: the access was revoked or is not correct. Kabacus imports nothing and tells the person to connect again.",
        "402: Kabacus tells the person that a paid SimpleFIN account is necessary. Kabacus imports nothing.",
        "On a 200, each errlist entry is a warning that Kabacus shows to the person. The import continues with the data that came:",
        "con.auth and other con.: on the accounts of that Connection (\"sign in to this bank again at your SimpleFIN server\"). Usually, these accounts come without new rows.",
        "act.failed and other act.: Kabacus does not import that account this time. It imports the other accounts.",
        "act.missingdata: Kabacus imports the rows of the account, with a warning that the list can be incomplete and the balance check can be different. A later sync adds the missing rows.",
        "gen. (also gen.api): a general warning. Kabacus also logs it for the developer, without the Access URL.",
        "Kabacus shows strings in the old errors array as general warnings.",
        "If a response is not valid version-2 JSON (no accounts array, or accounts without conn_id), Kabacus imports nothing. The message says that the SimpleFIN server does not support protocol version 2.",
        "A network failure writes nothing.",
        "Kabacus does not trust strings from the server (msg, errors, Connection and account names, descriptions). It shows them as plain text, removes control characters, and cuts messages at 300 characters."
      ]
    },
    {
      "type": "h2",
      "text": "A7.5 Where Kabacus keeps the access"
    },
    {
      "type": "p",
      "text": "Kabacus keeps the access in the store of the books, next to the books. The SQLite store and the PostgreSQL store do this in the same way. The schema of the SQLite store is the .kabacus file format. Thus, the file format has this data, and a local file has its own SimpleFIN access. Kabacus keeps nothing in a platform keyring, an environment variable or the configuration of the server. The queue belongs to the same access. Kabacus clears it when you disconnect or replace the access. Book exports do not include the queue or the access."
    },
    {
      "type": "p",
      "text": "What Kabacus stores for each set of books and each person: the Access URL, when it was claimed, and the times of its recent requests. It is not a part of a revision, the history or the audit log."
    },
    {
      "type": "p",
      "text": "Local `.kabacus` file"
    },
    {
      "type": "ul",
      "items": [
        "When you connect in one app, sync works in each app that opens that file: the KDE app, the desktop shell, the CLI and the web app (PWA).",
        "For a local file, the browser connects directly to the official SimpleFIN Bridge hosts at bridge.simplefin.org and beta-bridge.simplefin.org. For a different SimpleFIN host, use the desktop app or the CLI. The browser cannot verify the addresses that DNS gives.",
        "The file now has a bank credential. When you connect, the app tells you this in one sentence: each person who has this file can read the transactions of the connected banks until the access is disabled at the SimpleFIN server.",
        "When you open a file from an older version for the first time, the usual migration changes it to the new format. Older versions use their usual rule for files that are newer than they can read."
      ]
    },
    {
      "type": "p",
      "text": "Copies and exports. Save a Copy As…, the ledger export of the server, and an import of a .kabacus file as new ledgers all move books as a portable image. This image keeps users only as display names. The image does not have an access. A copy is how you share books with a different person. On a server, an export would otherwise give the bank credential of one member to a different member. Links (account tags) and imported transactions are in the image. Thus, after the person opens a copy, they connect again with a new token, and sync continues from where it stopped. A usual file-system copy or backup of a local file is the same file, and it has the access. (Decision C1.)"
    },
    {
      "type": "p",
      "text": "Server"
    },
    {
      "type": "ul",
      "items": [
        "One row for each member in each set of books. Only the caller can get their own row.",
        "SimpleFIN is available by default. Server operators can turn it off with `[import.simplefin]` and `enabled = false` in the server configuration. The default allowlist permits the official SimpleFIN Bridge hosts.",
        "Kabacus stores the Access URL in the same way as the books. It does not encrypt it separately (Decision C2)."
      ]
    },
    {
      "type": "h2",
      "text": "A8. Interfaces"
    },
    {
      "type": "p",
      "text": "Each route has its MCP tool, and local MCP has the same tools. All SimpleFIN routes use the access of the caller."
    },
    {
      "type": "table",
      "columns": [
        "Route",
        "MCP tool",
        "Kind"
      ],
      "rows": [
        [
          "POST /accounts/{account}/import",
          "import_statement",
          "write"
        ],
        [
          "GET /simplefin/connection",
          "get_simplefin_connection",
          "read (your own status, with pending_count for transactions that wait for import)"
        ],
        [
          "PUT /simplefin/connection",
          "connect_simplefin",
          "your own access, needs ledger-write"
        ],
        [
          "DELETE /simplefin/connection",
          "disconnect_simplefin",
          "your own access"
        ],
        [
          "GET /simplefin/accounts",
          "list_simplefin_accounts",
          "reads your own access. Set refresh to true to get a new list."
        ],
        [
          "PUT /accounts/{account}/simplefin-link",
          "link_simplefin_account",
          "write. To declare a new account, set create to money or revolving-debt."
        ],
        [
          "POST /simplefin/sync",
          "sync_simplefin",
          "needs ledger-write. Use automatic: true to fetch and save new transactions without a write to the ledger. Use pending: true to preview the saved queue without a bank request. Then, to import, send pending: true, dry_run: false, and the snapshot and head of the preview."
        ]
      ]
    },
    {
      "type": "ul",
      "items": [
        "The SimpleFIN routes and tools exist only when SimpleFIN is on. Kabacus shows them only when you can use them, as it does for the rewrite tools.",
        "For a linked account, list_accounts shows that it is linked, and if the access of the caller serves the link.",
        "The MCP bookkeeping skill gets an import guide. It tells the agent to preview, to show the counts, the balance check and each SimpleFIN warning to the person, and to commit with the same head. Then the agent shows what needs a category. The guide also tells the agent not to call sync or list many times, because of the daily budget. The agent must never ask the person to paste an Access URL. It can ask only for a token, which works one time.",
        "kabacus-cli has the same operations for a local file."
      ]
    },
    {
      "type": "h2",
      "text": "A8.1 App flows (KDE and web, desktop and phone)"
    },
    {
      "type": "p",
      "text": "Import a file. On the page of an account, choose Import statement… and select a file. For CSV, select a currency or the column with the unit names. Confirm the columns on a sample of rows. For OFX or QFX, check the currency in Review. Select a declared unit to correct it. Approve a new unit only if the name is correct. Review shows the counts (new, already in your books, already imported), the new and matched rows, and the balance check. For a matched row, it shows the matched transaction and lets you change the decision: import as new, select a different transaction, or skip. Then choose Import. A confirmation shows the count and a Categorize action, which opens the list of transactions without a category."
    },
    {
      "type": "p",
      "text": "Connect a bank in KDE or in the web app. On a phone, open More → Settings. Choose Connect SimpleFIN in Bank connections. If the button is disabled, make sure that your server has SimpleFIN and that you have permission to connect a bank. Use Get a SimpleFIN setup token to go to the Bridge. Paste the token, select Connect SimpleFIN, examine the host, and select Connect or Replace connection. For a local file, the confirmation tells you that the file has the bank credential. To get the latest list, use Refresh accounts. For each account, select an existing bank or card account, or select New bank account… or New credit card… and give it a name. You can also keep Don’t import. Connection warnings (for example, a bank where you must sign in again) also show here. On a server, the page has the title of your own connection (\"Your bank connection\"). It shows accounts that are linked through the connections of other members as read-only rows."
    },
    {
      "type": "p",
      "text": "To import, select Sync in Settings → Bank connections or in the register of a linked account. Select Review, and examine the transactions and the warnings. Then select Import. Import adds the new and matched transactions of all accounts together. If no account has new or matched transactions, the button changes to Close. You can change the start date of each account and review again. Select Categorize to open the imported transactions that do not have a category yet. After the first import, Kabacus looks for new activity automatically while the app is active. When saved transactions wait for import, a Transactions to import banner at the top of Overview shows their count. Kabacus also sends a notification with the same count. Select the banner to review the saved transactions. Then select Import to add or match them in your books. You can open the review again later, or use Sync in Bank connections to fetch a date range manually."
    },
    {
      "type": "p",
      "text": "In the web app, Overview shows the transactions that wait for import. If the browser permits it, the browser sends a notification with that count. Select Review to open the import queue. If SimpleFIN needs a new connection, select Replace connection to open the setup form in Bank connections."
    },
    {
      "type": "p",
      "text": "On a phone, Review is a full page. On a desktop, it is a dialog or a pane. Long lists show in pages. Errors give the line of the file or the account. All text is translated in each catalog in the same change."
    },
    {
      "type": "h2",
      "text": "A9. Transactions without a category, after an import"
    },
    {
      "type": "ul",
      "items": [
        "Imported transactions show immediately in the list of transactions without a category. The Categorize action opens this list. To categorize, use the usual edit in place: change the account of the expenses:uncategorized posting. For a card purchase that a fund paid, also change the source line.",
        "A change to a rule that exists: the uncategorized warning and the Categorize list must use the transactions that still have a posting to `expenses:uncategorized`. They must not use the balance of that account. With imports, money in and money out (and the two halves of a card payment) can make the balance zero while many transactions still need a category. The warning shows the count."
      ]
    },
    {
      "type": "h2",
      "text": "A10. Later, not now"
    },
    {
      "type": "p",
      "text": "These items are recorded so that the first release has space for them and does not build them partially: rules that categorize or rename by payee; finding and merging the two halves of a transfer or card payment; pending transactions; scheduling on the server when all apps are closed; loan schedules and investment analysis; QIF, CAMT.053 and MT940; more than one SimpleFIN access for each person; servers with SimpleFIN protocol version 1; use of mcc, the raw memo of the bank, extra or transacted_at; and attaching the original file."
    },
    {
      "type": "h2",
      "text": "A11. Acceptance"
    },
    {
      "type": "p",
      "text": "All tests use synthetic fixtures that look real (possible payees, amounts and institution names)."
    },
    {
      "type": "p",
      "text": "Files and the operation"
    },
    {
      "type": "ol",
      "items": [
        "An OFX bank statement of 40 rows goes into an empty checking account: 40 new rows and one revision. The balance of the account is equal to the LEDGERBAL of the file, and expenses:uncategorized has the negative sum.",
        "The same file again: 40 duplicates and no revision.",
        "A second file that overlaps the first by 15 rows: only the rows that do not overlap are new.",
        "A Harbor Street Cafe transaction of −18.40, entered by hand two days before the posted date of the bank: the row is matched. The transaction keeps its category and description, gets the tag and is cleared. No balance changes.",
        "Two identical rows on one day in a CSV without ids: two transactions. A second import adds nothing.",
        "A credit card OFX with purchases, one refund and one payment: after the import, the reserve of the card is equal to what the card owes, and cash_on_hand shows no new reserve-mismatch.",
        "A card payment in the checking import and the card import: after the two imports, the result on each account is the same as one pay_card of that amount. For the pair, uncategorized has a sum of zero, and the two transactions still show in the Categorize list.",
        "Kabacus refuses a CSV with 03/04/2026 dates and no format. The message asks for the date format. With the format, the import works.",
        "For a EUR file imported into books with USD transactions, Kabacus matches only EUR postings and writes new postings in EUR.",
        "An old head on commit: conflict, and Kabacus writes nothing."
      ]
    },
    {
      "type": "p",
      "text": "SimpleFIN (against an in-memory mock that works as in A7.1 \"Observed on the Bridge\")"
    },
    {
      "type": "ol",
      "items": [
        "Connect with a token. A second claim of the same token gets 403 and the \"may be compromised\" message. The /info of the mock gives [\"1.0\"], and the connection still works.",
        "The list shows two Connections. Their accounts have the same account id, which has a space in it. Each one links to a different account. Sync makes a preview, and then commits with the snapshot as one revision for the two accounts. It sends exactly one /accounts request with version=2. A row with payee and description becomes payee | description. Kabacus counts a pending row and does not import it. A second sync adds nothing.",
        "Kabacus refuses a token before it sends a request if its URL is http://, resolves to a private address, or (on a server) is not on the allowlist.",
        "The Access URL is not in a response, log, audit entry, revision or exported file. The test searches them to make sure.",
        "errlist with con.auth for one Connection, act.failed for an account of a different Connection, and a gen.api notice about the range: the affected accounts import nothing and show their warnings. The other accounts import, and the gen.api message shows as a warning. Kabacus reads an unknown code act.somethingnew as act..",
        "A 403 from /accounts imports nothing and asks the person to connect again. Kabacus refuses a response with the version-1 shape and shows the protocol-version message.",
        "Kabacus refuses a sync for more than 90 days and sends no request. It refuses a twenty-first fetch in 24 hours and gives the time of the next permitted fetch. The count stays after a restart.",
        "You cannot link a remote account that has a URL as its currency, and Kabacus never opens the URL."
      ]
    },
    {
      "type": "p",
      "text": "Storage and tenants"
    },
    {
      "type": "ol",
      "items": [
        "Local file: connect, close the store and open the same file again. Sync works without a new token. Save a Copy As… makes a file with the links and transactions, but without the access. A sync of the copy asks you to connect.",
        "Server, two members of the same books, each with their own access on different Connections: the list of each member shows only their own remote accounts. The sync of each member imports only the accounts linked through their own access, and shows the accounts of the other member as linked through another member. No member can commit the snapshot of the other member. If one member uses all of their request budget, this does not affect the other member.",
        "Server: no route or tool, called as member B or as an administrator, shows if member A is connected or gives data about the access of A. When A is removed from the books, Kabacus deletes the access of A.",
        "The ledger export of the server has no access for any member.",
        "Cases 19–22 pass on SQLite and on PostgreSQL where they apply (the shared store suite)."
      ]
    },
    {
      "type": "p",
      "text": "In all places"
    },
    {
      "type": "ol",
      "items": [
        "Local books and server books give the same results for cases 1–7 and 12 (the shared suite).",
        "Each app flow in A8.1 passes GUI end-to-end tests at 1280 × 800 and 390 × 844."
      ]
    }
  ]
},
{
  "slug": "manual-scope",
  "title": "About this manual and implementation status",
  "summary": "What this manual covers, which interface to use, and which functions are planned.",
  "group": "Start here",
  "blocks": [
    {
      "type": "h2",
      "text": "Choose your starting point"
    },
    {
      "type": "p",
      "text": "This manual is the public reference for Kabacus. It tells you how to use Kabacus and what its accounting rules are. It covers the KDE app, the web app and its desktop shell, kabacus-cli and shared servers. If you keep your own books, start with Getting started. If you operate a server, also read Running kabacus-server and Signing in and roles."
    },
    {
      "type": "table",
      "columns": [
        "You want to…",
        "Use…"
      ],
      "rows": [
        [
          "Keep books on one computer",
          "A local .kabacus file. You do not need an account or a server."
        ],
        [
          "Use books in a browser",
          "The PWA. The browser keeps the file."
        ],
        [
          "Share books between devices or people",
          "A server, HTTPS and sign-in."
        ],
        [
          "Automate reports or bookkeeping",
          "kabacus-cli or an MCP client. The same validation applies."
        ]
      ]
    },
    {
      "type": "h2",
      "text": "The specification"
    },
    {
      "type": "p",
      "text": "This manual is the Kabacus specification. It tells what Kabacus does and why. The apps, kabacus-cli and kabacus-server follow it. If an app does not agree with the manual, the app has a bug. Report it. The manual marks work that is planned but not done. We checked the manual against the application source and kabacus-cli --help on November 14, 2026. Your installed version can be different. Read the command help of your version before you run an example. The screenshots show the real web app with synthetic sample books, not the books of a real household."
    },
    {
      "type": "p",
      "text": "The shared libraries do the accounting, validation, reports and revisions for all interfaces. A different appearance does not mean different accounting. The red abacus icon is the same on this website and in all apps. The charcoal theme is only for this website. The web app uses neutral light and dark surfaces with green accents. The KDE app uses your system theme."
    },
    {
      "type": "h2",
      "text": "Planned and not done yet"
    },
    {
      "type": "ul",
      "items": [
        "These functions are planned: pages for mortgages and installment loans, the edit of split transactions in the app, and more than one ledger in one database.",
        "The app does not yet give general workflows to delete, rename or rewrite balance assertions. Use the documented command or MCP operation only when its rewrite gates are on.",
        "There is no portal for administration or registration. A server signs people in through an external OAuth 2.0 / OpenID Connect provider. Or, the server operates in single-user mode with authentication off, which you must set explicitly.",
        "kabacus-cli and kabacus-server do not import journals now. Start new books in Kabacus, and record opening balances. Do not import a journal.",
        "To move books between installations, you will exchange .kabacus files. This is planned. Now, kabacus-cli exports a journal. A journal does not keep the full audit history.",
        "Warnings and refusals that the server writes can stay in English. Tablet layouts use an icon rail. They have fewer tests than the desktop and phone layouts."
      ]
    },
    {
      "type": "h2",
      "text": "How to read the manual"
    },
    {
      "type": "p",
      "text": "Steps tell you what to do in the app. Reference tables give the rules of the shared engine. The examples use declared accounts and USD. Use your own paths, currency and dates. The app calls it a reserve. The API and MCP call it a fund. A revision is a numbered change to the books. It is not a transaction number."
    },
    {
      "type": "links",
      "slugs": [
        "getting-started",
        "glossary",
        "troubleshooting"
      ]
    }
  ]
},
{
  "slug": "bookkeeping-example",
  "title": "A worked household example",
  "summary": "Follow income, reserves, a card purchase, a payment and a repayment. Each amount counts only one time.",
  "group": "Start here",
  "blocks": [
    {
      "type": "h2",
      "text": "Start with the money that you have"
    },
    {
      "type": "p",
      "text": "These examples are separate, in USD, and the opening balances are already recorded. Checking has $2,000. There are no reserves or receivables, and the card owes nothing. Cash on Hand is $2,000. A reserve is a part of Checking. It is not a different bank account."
    },
    {
      "type": "h2",
      "text": "Set money aside and spend it"
    },
    {
      "type": "table",
      "columns": [
        "Event",
        "Checking at the bank",
        "Reserves, with card reserves",
        "Cash on Hand"
      ],
      "rows": [
        [
          "Start",
          "$2,000",
          "$0",
          "$2,000"
        ],
        [
          "Set aside $500 for insurance",
          "$2,000",
          "$500",
          "$1,500"
        ],
        [
          "Buy groceries for $80 with the card",
          "$2,000",
          "$580",
          "$1,420"
        ],
        [
          "Pay $80 to the card",
          "$1,920",
          "$500",
          "$1,420"
        ],
        [
          "Pay $200 for insurance from its reserve",
          "$1,720",
          "$300",
          "$1,420"
        ]
      ]
    },
    {
      "type": "p",
      "text": "When you set money aside, you change the purpose of the money. The bank balance does not change. When you buy an item with the card, Kabacus immediately sets aside the money to pay the card. The later payment decreases the bank money and the card reserve. Thus, it does not decrease Cash on Hand a second time. When you spend from the insurance reserve, you spend money that Cash on Hand does not include."
    },
    {
      "type": "h2",
      "text": "Receive income and repayments"
    },
    {
      "type": "p",
      "text": "When you receive a salary of $1,000 into Checking, Cash on Hand increases by $1,000. When you pay $60 for a different person from free money, Cash on Hand decreases by $60 and the receivable increases. When the person pays you back $60, the receivable clears and Cash on Hand increases by $60 again. This is a repayment. It is not new salary."
    },
    {
      "type": "h2",
      "text": "Make sure that the result is correct"
    },
    {
      "type": "ol",
      "items": [
        "Examine the preview of each event and the accounts that it changes.",
        "Compare the inclusive balance of Checking with the bank statement. The inclusive balance includes the reserves.",
        "On Credit, compare the amount that the card owes with its reserve.",
        "If a change is not what you expected, examine its numbered revision in Activity."
      ]
    },
    {
      "type": "links",
      "slugs": [
        "cash-on-hand",
        "reserves",
        "credit-cards",
        "people"
      ]
    }
  ]
},
{
  "slug": "glossary",
  "title": "Glossary and accounting signs",
  "summary": "The words, balances and identifiers that Kabacus uses.",
  "group": "Start here",
  "blocks": [
    {
      "type": "h2",
      "text": "Primary terms"
    },
    {
      "type": "table",
      "columns": [
        "Term",
        "Meaning"
      ],
      "rows": [
        [
          "Books / ledger",
          "The accounts, commodities and transactions that you keep. A database can have more than one ledger. The app cannot select a ledger yet."
        ],
        [
          "Posting",
          "The part of a transaction for one account. The real postings of a transaction have a sum of zero, for each commodity or through a supported cost."
        ],
        [
          "Commodity",
          "The unit of an amount: USD, EUR or a different symbol. Upper case and lower case are different in symbols."
        ],
        [
          "In your pocket / Cash on Hand",
          "The money you can spend now. Kabacus has already taken out money you set aside."
        ],
        [
          "Free money",
          "The balance of a money account, without the reserves below it."
        ],
        [
          "Inclusive balance",
          "An account and its subaccounts together. For a bank account, this includes reserves."
        ],
        [
          "Satchel / reserve / fund",
          "Money that you set aside in its bank account. It is not a monthly budget."
        ],
        [
          "Card reserve",
          "Money that you keep to pay what one card owes."
        ],
        [
          "Receivable / payable",
          "What a person owes you / what you owe a person."
        ],
        [
          "Revision / head",
          "The numbered state of the books. Kabacus uses it to find changes that occur at the same time."
        ],
        [
          "Transaction id",
          "A number that Kabacus gives to a transaction when you record it first. It does not change when you edit the transaction."
        ],
        [
          "Dry run",
          "Kabacus applies a change in memory and checks it, but does not save it."
        ]
      ]
    },
    {
      "type": "h2",
      "text": "Positive and negative"
    },
    {
      "type": "p",
      "text": "A positive posting adds to the balance of an account. A negative posting subtracts from it. For example, a bank purchase of $25 usually posts +25 to expenses:groceries and −25 to assets:bank:checking. Income and liabilities usually have negative ledger balances. The app shows income and equity as positive amounts in a neutral color. This does not change the signs that Kabacus stores."
    },
    {
      "type": "h2",
      "text": "A balance is not the money that you can spend"
    },
    {
      "type": "p",
      "text": "A bank balance can include money that you reserved for bills or cards. Cash on Hand is the part that you can spend. Also, a credit limit is not cash that you can spend, and it is not a part of Cash on Hand."
    },
    {
      "type": "links",
      "slugs": [
        "accounts",
        "cash-on-hand",
        "ledger-rules"
      ]
    }
  ]
},
{
  "slug": "backup-and-recovery",
  "title": "Save copies, back up and recover",
  "summary": "Keep local books and browser storage safe, and know what the history can recover.",
  "group": "Start here",
  "blocks": [
    {
      "type": "h2",
      "text": "Choose a backup method"
    },
    {
      "type": "p",
      "text": "For local books, you must schedule backups, keep them and test the restore. For shared books, the host must do this. The history of Kabacus records edits. It cannot recover a deleted database or a disk that does not work."
    },
    {
      "type": "ol",
      "items": [
        "To make a separate .kabacus copy from the app, use File → Save a Copy As….",
        "Keep copies on a different device or backup service. Use a retention policy that you control.",
        "Open a copied file separately. Before you use it, examine the accounts, the recent transactions and Activity. Keep the original until you know that the copy is correct."
      ]
    },
    {
      "type": "h2",
      "text": "Copy SQLite safely"
    },
    {
      "type": "p",
      "text": "A local database that is in use can use the write-ahead log of SQLite. If you copy only the main .kabacus file while it is open, the copy can be missing saved changes. Use the copy operation of the app. For an operator backup, use the consistent backup method of SQLite, or stop all writers before you copy the file. Do not delete the -wal or -shm files next to an open database."
    },
    {
      "type": "h2",
      "text": "Books in a browser"
    },
    {
      "type": "p",
      "text": "Chromium can write to the file that you selected, if you give permission. Other browsers keep books in browser storage, and Save a Copy As… downloads them. Export a copy before you clear site data, change browser profiles or remove the PWA. The offline files of an installed PWA are not a backup of the books."
    },
    {
      "type": "h2",
      "text": "Recover carefully"
    },
    {
      "type": "ol",
      "items": [
        "Stop writes. Keep a copy of the damaged or unexpected state.",
        "Open the last backup that you checked, in a separate window or a separate server instance.",
        "Compare the last transactions and the revision history with your statements.",
        "Restore with your database or hosting procedure. Then connect the clients again and refresh before you write."
      ]
    },
    {
      "type": "p",
      "text": "A past revision helps you to understand changes. There is no single button that reverts the books. A void adds a reversal, and an edit records a new revision. The history keeps all earlier revisions. A journal export is a format to exchange data. It is not a database backup with the full history."
    },
    {
      "type": "links",
      "slugs": [
        "books",
        "history",
        "web-app"
      ]
    }
  ]
},
{
  "slug": "ledger-rules",
  "title": "Amounts, balancing and validation",
  "summary": "Exact money, declarations, missing amounts, costs, dates and balance assertions.",
  "group": "Reference",
  "blocks": [
    {
      "type": "h2",
      "text": "Exact amounts and commodities"
    },
    {
      "type": "p",
      "text": "An amount keeps a commodity symbol, an integer mantissa of any size and a maximum of 255 decimal places. The display style is separate from the value. For example, 12.50 is the mantissa 1250 with two places. If a write has more places than the commodity accepts, Kabacus refuses it. A write never rounds off extra precision silently."
    },
    {
      "type": "p",
      "text": "In Settings, open Currency. Give each commodity a unique name and the number of decimal places that it accepts. Use 0 for dog toy or Stanley nickel, 12 for XMR and 18 for ETH. Select the main currency for Cash on Hand. Existing books keep their cash currency. A new transaction does not change it. You can rename a commodity. You can remove an unused commodity after you remove its prices.",
    },
    {
      "type": "p",
      "text": "Use an ordinary money account for a wallet. You can keep several commodities in one account. Use the same unit on both sides to receive, move or spend 10 Stanley nickel or 3 dog toy. For an exchange, choose Postings. For example, enter −0.05 ETH with a total price of 0.2904697 XMR and receive 0.2904697 XMR in Monero. Record a network fee separately. Only the fee is an expense.",
    },
    {
      "type": "p",
      "text": "A price is the amount of the main currency for one unit on a date. The balance sheet uses the last price on or before its date. It shows the quantity of each holding. If there is no price, the quantity stays visible and the holding is excluded from net worth. A price does not change Cash on Hand.",
    },
    {
      "type": "p",
      "text": "Use GET /commodity or get_commodity to see the units. Use POST /commodity with the current If-Match header. For a new unit use action declare, symbol and places. For rename, give the new name in to. Use remove for an unused unit, set_main for the main currency, or price with date and the decimal string price. An empty price removes that date. The MCP tools are declare_commodity and manage_commodity. Use the same tool names in a kabacus-cli run script. Preview your change before you save."
    },
    {
      "type": "p",
      "text": "Account and commodity declarations are exact, and upper case and lower case are different. A declaration of assets:bank does not declare assets:bank:checking, and USD is different from usd. An amount without a symbol has the empty commodity, and it also needs a declaration. There is no mode without checks."
    },
    {
      "type": "h2",
      "text": "Balance and amounts that are not given"
    },
    {
      "type": "p",
      "text": "Real postings must balance exactly. Balanced virtual postings, written as [account], balance as a separate group. Unbalanced virtual postings, written as (account), are not included in the real balance check. In each transaction, a maximum of one real posting and one balanced virtual posting can be without an amount. Kabacus calculates the missing amount from the other postings in its group. If the result has more than one commodity, Kabacus stores each commodity as a separate posting."
    },
    {
      "type": "p",
      "text": "Supported unit costs (@) and total costs (@@) are included in the balance. They do not change the balances that assertions check. A posting with an assertion must have an amount that you write. Kabacus does not calculate it from the asserted balance."
    },
    {
      "type": "h2",
      "text": "Dates and assertions"
    },
    {
      "type": "p",
      "text": "Transactions use calendar dates, without a time zone or a time of day. An assertion checks the end of its day. This includes each transaction with a date on or before that day. The order in one day does not change the result. If you move an edited transaction to a different date, Kabacus checks the assertions again from the earlier date."
    },
    {
      "type": "table",
      "columns": [
        "Operator",
        "Checked balance"
      ],
      "rows": [
        [
          "=",
          "This account, only the given commodity."
        ],
        [
          "=*",
          "This account and all its subaccounts, only the given commodity."
        ],
        [
          "==",
          "The full balance of this account. Other commodities must be zero."
        ],
        [
          "==*",
          "The full balance of this account and its subaccounts. Other commodities must be zero."
        ]
      ]
    },
    {
      "type": "p",
      "text": "New assertions on money accounts are inclusive. Thus, when you move cash into their reserves, reconciliation stays correct. If a change makes an assertion false, Kabacus refuses it. The message gives the account, the day, the asserted amount and the calculated amount."
    },
    {
      "type": "h2",
      "text": "How Kabacus writes"
    },
    {
      "type": "ol",
      "items": [
        "Kabacus compares the expected head with the current revision. If the head is old, Kabacus refuses the write.",
        "Kabacus applies the change in memory. It checks amounts, balance, assertions and declarations.",
        "Kabacus stores all row changes and their audit record together as one revision."
      ]
    },
    {
      "type": "p",
      "text": "A dry run does the same checks, but stores nothing. A batch has a maximum of 100 writes and becomes one revision. A refused write, a conflict or a save without a change does not make a revision. A description cannot have a line break or a semicolon. Put structured data in the supported fields."
    },
    {
      "type": "links",
      "slugs": [
        "transactions",
        "reconcile",
        "import-export"
      ]
    }
  ]
},
{
  "slug": "troubleshooting",
  "title": "Troubleshooting and warning reference",
  "summary": "What to do about shortfalls, edit conflicts, reserves that do not agree, and connection problems.",
  "group": "Reference",
  "blocks": [
    {
      "type": "h2",
      "text": "A change does not save"
    },
    {
      "type": "table",
      "columns": [
        "Symptom",
        "Meaning and next step"
      ],
      "rows": [
        [
          "Conflict / stale head",
          "A person or a different window wrote after your preview. Refresh and examine Activity. Then review a new preview before you save. Do not send the old write again without a check."
        ],
        [
          "Not enough to set aside",
          "The source does not have enough money for the amount on that date or on a later day. Examine transactions with future dates. Decrease the amount, or correct the date."
        ],
        [
          "Balance assertion failed",
          "The change does not agree with a statement check that exists. Examine the account and the day in the message. Correct the transaction. Do not remove the check to hide a difference."
        ],
        [
          "Too many decimal places",
          "Enter an amount that is correct for the commodity. Kabacus never rounds it for you."
        ],
        [
          "Undeclared account or commodity",
          "Examine the spelling and the upper case and lower case letters. Use a declared path or symbol. A declaration of a parent account does not declare its subaccounts."
        ],
        [
          "Server unavailable / writes disabled",
          "You can read the data that is loaded. Examine the connection and the sign-in. Kabacus tries again, and it does not keep writes in a queue."
        ],
        [
          "No Save action on an edit",
          "A transaction without a change has nothing to save, and Kabacus makes no revision."
        ]
      ]
    },
    {
      "type": "h2",
      "text": "Overview warnings"
    },
    {
      "type": "table",
      "columns": [
        "Warning",
        "What to examine"
      ],
      "rows": [
        [
          "negative-fund",
          "A reserve is overdrawn. Before you set aside more, examine its spending and its source account."
        ],
        [
          "negative-reserve",
          "The reserve of a card is below zero, or the card has a credit. Usually, this is because you recorded a payment without the purchases that it paid. Kabacus subtracts the shortfall from free money. Fix opens the card. Record the missing purchases."
        ],
        [
          "negative-free-money",
          "The reserves are more than the money in their bank account. Review the reserves and the bank transactions."
        ],
        [
          "reserve-mismatch",
          "The card reserve and the amount that the card owes are different. Examine Credit and look for missing reserve lines."
        ],
        [
          "unreserved-unaccounted",
          "The marked card transactions do not explain all of the reserve difference. Look for separate movements in the reserve."
        ],
        [
          "clearing-not-cleared",
          "A clearing account holds money for more than 30 days. Kabacus counts the days to the date of the newest transaction. Record the split of the payment from the clearing account."
        ],
        [
          "unclassified",
          "No account-kind rule matches the account. Examine the path and the rule table of the host."
        ],
        [
          "uncategorized",
          "Some transactions still post to expenses:uncategorized. The warning counts them also when their amounts cancel. Choose Fix on Accounts to open the Categorize register."
        ],
        [
          "duplicate-display-name",
          "Two accounts have the same display name. Use their paths to tell them apart. Satchels can share a name."
        ],
        [
          "exclusive-assertion",
          "An older assertion on a money account does not include reserves. Before you change old reserve lines, review the change to an inclusive assertion. You must have rewrite access."
        ]
      ]
    },
    {
      "type": "p",
      "text": "Warnings show a problem, but they do not stop writes. Validation errors stop writes. Thus, a save can be successful while a warning stays."
    },
    {
      "type": "h2",
      "text": "File permission and browser recovery"
    },
    {
      "type": "p",
      "text": "After a browser restart, Chromium can ask for permission to open each file again before you edit. Other browsers use browser storage. If Kabacus refuses a file, make sure that it is a real .kabacus database from a compatible version. If you change the name of a different SQLite file, this does not convert it. Keep a copy before you try to recover a file."
    },
    {
      "type": "h2",
      "text": "Report a problem that you can repeat"
    },
    {
      "type": "p",
      "text": "Desktop diagnostic logs use English messages that do not change. Thus, support can search for them in all languages. The KDE app uses the Qt logging category me.hallb.kabacus. To get debug messages, set QT_LOGGING_RULES to me.hallb.kabacus.debug=true before you start the app. The message desktop ready shows that the window loaded."
    },
    {
      "type": "p",
      "text": "For the Tauri desktop app, find kabacus-desktop.log in ~/Library/Logs/me.hallb.kabacus.web on macOS, in %LOCALAPPDATA%/me.hallb.kabacus.web/logs on Windows, or in $XDG_DATA_HOME/me.hallb.kabacus.web/logs on Linux. The default of $XDG_DATA_HOME is ~/.local/share. To get debug messages, set RUST_LOG=debug before you start the app. A failure at start shows the step that failed. It does not show file paths."
    },
    {
      "type": "p",
      "text": "Record the version of the app, the interface, the operation, the error message and the revision. Settings → About shows the version of the app, not the version of the server. For technical data, expand Details. If possible, repeat the problem with synthetic books. Before you share logs or sample files, remove financial data, credentials and personal information."
    },
    {
      "type": "links",
      "slugs": [
        "credit-cards",
        "reconcile",
        "signing-in",
        "backup-and-recovery"
      ]
    }
  ]
},
{
  "slug": "cli-reference",
  "title": "Command-line reference",
  "summary": "Usual read and write commands, exit codes, and scripts that use revisions.",
  "group": "Beyond the window",
  "blocks": [
    {
      "type": "h2",
      "text": "Find the commands in your version"
    },
    {
      "type": "code",
      "text": "kabacus-cli --help\nkabacus-cli report --help\nkabacus-cli commands"
    },
    {
      "type": "p",
      "text": "The help of your installed version is correct for the flags in your release. The current CLI has info, new, report, export, history, run, commands, mcp, completions and man. Commands that read accept --json. Help exits with 0. A usage error exits with 2. An operation failure exits with 1."
    },
    {
      "type": "h2",
      "text": "Read local books"
    },
    {
      "type": "code",
      "text": "kabacus-cli info household.kabacus --json\nkabacus-cli report household.kabacus cash-on-hand\nkabacus-cli report household.kabacus register --account assets:bank:checking\nkabacus-cli report household.kabacus income-statement --period 2026-10-01..2026-10-31 --csv\nkabacus-cli history household.kabacus\nkabacus-cli history household.kabacus --diff 42"
    },
    {
      "type": "h2",
      "text": "Reports"
    },
    {
      "type": "p",
      "text": "report accepts cash-on-hand, register (with --account), balance-sheet, income-statement, cash-flow, categories, cash-on-hand-history or receivables. --period FROM..TO sets the dates. --csv writes a table, not JSON."
    },
    {
      "type": "h2",
      "text": "Make and export books"
    },
    {
      "type": "code",
      "text": "kabacus-cli new household.kabacus --name Household --currency USD --account assets:bank:checking\nkabacus-cli export household.kabacus -o household.journal"
    },
    {
      "type": "p",
      "text": "new makes books with one money account and a currency. The defaults are assets:bank:checking and USD. export writes the books as journal text. It is not a database backup with the full history. There is no journal import."
    },
    {
      "type": "h2",
      "text": "Run a script"
    },
    {
      "type": "code",
      "text": "kabacus-cli run changes.json --books household.kabacus\nkabacus-cli run changes.json --books household.kabacus --head 42 --save"
    },
    {
      "type": "p",
      "text": "Use commands to find action identifiers and schemas. Do not guess them. Each step selects a command. as gives a name to a result, and a later {\"$ref\": \"name\"} uses it. The script is all or nothing, and it saves one revision. --head sets the expected revision. If the revision is old, you get a conflict. Without --save, the script is a dry run."
    },
    {
      "type": "h2",
      "text": "Limits of automation"
    },
    {
      "type": "code",
      "text": "kabacus-cli mcp --books household.kabacus --read-only\nkabacus-cli mcp --attach 9234"
    },
    {
      "type": "p",
      "text": "The port here is an example. It must be the same as the Automation channel that you turned on in the app. Do not use --attach and --books together. A browser tab has no attached control channel. Headless MCP opens only the files that you give. You can use --books more than one time. In headless mode, rewrite operations need --allow-rewrites. This is a global flag, so it also lets run scripts declare or rename accounts."
    },
    {
      "type": "links",
      "slugs": [
        "cli-and-mcp",
        "history",
        "ledger-rules"
      ]
    }
  ]
},
{
  "slug": "server-operations",
  "title": "Server configuration and operations",
  "summary": "Storage, HTTPS, authentication, rule reloads and recovery for operators.",
  "group": "Running a server",
  "blocks": [
    {
      "type": "h2",
      "text": "Storage and configuration"
    },
    {
      "type": "p",
      "text": "The container reads /etc/kabacus/server.toml. By default, it uses /data/books.kabacus, and it makes this file at the first start. Mount persistent data outside the image. For SQLite, use database. For PostgreSQL, use database_url. KABACUS_DATABASE can override the location of the database. The two backends use the same accounting rules."
    },
    {
      "type": "h2",
      "text": "Connect clients"
    },
    {
      "type": "p",
      "text": "Configure [remote] for the HTTPS listener, the certificates and the trust. Clients use Connect to a Server…, and they can give a private CA. The same API and /mcp operations are available through the remote listener. To serve the web app, configure web_dir and use /app/. The web app needs a correct provider redirect URI and CORS configuration. Never put a client secret in browser code."
    },
    {
      "type": "h2",
      "text": "Authentication and authorization"
    },
    {
      "type": "p",
      "text": "For shared or remote books, configure an OIDC issuer and a role mapping. The local mode without authentication is a mode that you must select. It works only on a unix socket or loopback. Never use it when OAuth does not work. ledger-read lets a person see the books. ledger-write lets a person do usual bookkeeping. ledger-rewrite lets a person do gated rewrites. Configure the claim and role_map for the real token shape of the provider. By default, the host allows rewrites. To refuse rewrites for all users and roles, start the server with --no-rewrite."
    },
    {
      "type": "p",
      "text": "MCP clients sign in separately with bearer tokens and protected resource metadata. Behind a reverse proxy, configure [mcp] resource_url and the necessary scopes for the external endpoint. Test usual app access and MCP role control."
    },
    {
      "type": "h2",
      "text": "Account-kind configuration"
    },
    {
      "type": "p",
      "text": "Account kinds come from account_kinds rules, in their order. The first rule that matches is used. * matches a segment or a part of a segment. ** matches one or more segments. If you give a custom table, it replaces all the defaults. Thus, include each rule that the books need. SIGHUP loads the configuration again. card_reserve_account gives the pattern of the reserve path, usually assets:bank:checking:card-{card}."
    },
    {
      "type": "h2",
      "text": "Operate and recover"
    },
    {
      "type": "ul",
      "items": [
        "Keep the data volume writable. If possible, make the remaining container read-only. A separate unix-socket deployment can use --network none. A remote HTTPS deployment needs a listener that clients can reach.",
        "Collect logs from stderr, or from the systemd journal when its socket is mounted. The default RUST_LOG level is info. Request events record the route template, the HTTP method, the status and the duration. Refused credentials and missing permissions are warnings. At all levels, they do not include personal information, credentials or book data.",
        "Make consistent backups with the backup tools of the database. Make sure that a restore works, in a separate location. A running SQLite database can have a WAL, so a usual file copy is not sufficient.",
        "After a restore or a migration, make clients refresh and do a new preview against the restored revision.",
        "For the configuration keys, volumes, migration and start commands of your installed version, use the container README."
      ]
    },
    {
      "type": "links",
      "slugs": [
        "server",
        "signing-in",
        "backup-and-recovery",
        "accounts"
      ]
    }
  ]
},
  {
    slug: "getting-started",
    group: "Start here",
    title: "Getting started",
    summary: "Install Kabacus, make your first books and record your first transaction.",
    blocks: [
      p("Kabacus keeps double-entry books in a database. Usually, this is a file on your computer with a name that ends in .kabacus. You do not need a server or a sign-in."),
      h2("Make your first books"),
      ol(
        "Install the app (see Download) and start it. When no books are open, the app shows Welcome.",
        "Choose New Books…. Choose where to save the .kabacus file. Then give the books a currency and a first account.",
        "Use Set up accounts to link a bank account through SimpleFIN, or to import a statement into your first account. You can close setup. To go back to it, use Add.",
        "Press Add (Ctrl+N) and choose what happened, for example spent, received, transfer or set aside. For a purchase with a card, choose Spent and set From to the card.",
        "Type the amount. The preview shows the balances before and after the change. It also shows if the books balance. When the preview is correct, save.",
      ),
      h2("Link accounts and bring in transactions"),
      ol(
        "Open Add and choose Set up accounts. The wizard also opens after you make new books, and the first time you sign in to a server in this app.",
        "If your books have SimpleFIN, choose Bank connections. Connect with your setup token. Then match each bank or card account to an account in the books. You can also make a bank account or a credit card when you link.",
        "Choose Continue. To import an OFX, QFX or CSV file, select its account and choose Import statement…. If you linked an account through SimpleFIN, you can choose Sync bank transactions.",
        "Examine the transactions. When they are correct, confirm the import. You can close setup at any time. To go back to it, use Add.",
      ),
      h2("Coming from hledger?"),
      p("Kabacus does not import journals now. Start new books. Record the opening balance of each account with Postings against equity:opening. Then reconcile the accounts against your statements. kabacus-cli export can still write your books as an hledger journal. See Export to hledger."),
      h2("Where things are"),
      p("The sidebar starts with a search field. Type a payee, a memo or an account, and press Enter. Kabacus finds it in the transactions of all accounts. Assistant appears directly above Overview. Overview is the default page. Settings is at the bottom. The bottom of the sidebar also shows where your books are and that Kabacus saves each change. Overview starts with Available to spend, which is your Cash on Hand. Assistant suggestions, when available, appear below that amount and its calculation."),
      p("Each page has a header with its title and actions. Some pages show a list and its details next to each other, for example Accounts and Satchels. On these pages, the list and the details each have a header."),
      p("You can add Kabacus to a horizontal panel on Plasma 6.2 or later. Put the panel in edit mode, choose Add Widgets, and add Kabacus. The panel shows Available to spend for the books that are open in the KDE app. Click the amount to see a maximum of five recent transactions, with their dates and amounts. If more than one book window is open, the widget uses the last window that you used. When you close those books or sign out, the widget clears the values. After you quit the app, the panel continues to show Available to spend and the recent transactions for the books in your settings."),
{
      "type": "h2",
      "text": "Do these checks before you use the books"
},
{
      "type": "ol",
      "items": [
            "Use account paths that agree with the account-kind rules, for example assets:bank:checking. On Overview, look for accounts that do not have a kind.",
            "Record the opening balances. Compare them with the real accounts. Do not enter an existing balance again as new income.",
            "In Accounts, examine the first transaction that you saved. In Activity, examine its revision.",
            "Save a separate copy of the file. Make sure that the copy opens before the file becomes your only record."
      ]
},
{
      "type": "links",
      "slugs": [
            "bookkeeping-example",
            "backup-and-recovery",
            "accounts"
      ]
}
    ],
  },
  {
    slug: "books",
    group: "Start here",
    title: "Books, files and windows",
    summary: "What a set of books is, how files and windows work, and why amounts are exact.",
    blocks: [
      p("The books are a SQLite file (.kabacus). The apps and kabacus-cli open this file directly. On a server, the books can be a SQLite file or a PostgreSQL database. The two operate identically. You or your host must make backups of the database."),
      h2("The File menu"),
      p("In the desktop apps, use File to open books or to change to other books. In a browser, open the books menu in the sidebar. On a phone, use More → Switch Books…."),
      ul(
        "New Window (Ctrl+Shift+N), New Books…, Open Books… (Ctrl+O) and Open Recent.",
        "Save a Copy As… (Ctrl+Shift+S), Close Window (Ctrl+Shift+W) and Quit (Ctrl+Q).",
        "Connect to a Server… opens books on a server. It has no shortcut. No other command asks for a server address.",
      ),
      h2("One set of books per window"),
      p("The title of the main window shows the selected section, for example Accounts — Kabacus. The title stays the same when you examine an import or open an account in that section."),
      p("On the desktop, these items open in a separate window above the books: a form, Settings, and the tools (Reconcile, Import statement, bank connections, Set up accounts and the details of a revision). The books window waits until that window closes. Items that you open from that window stay in it, for example Review before saving. If you typed a change in a form and then close its window, Kabacus asks before it discards the change. Cancel does the same. On a phone, these items open on the full screen."),
      p("Open Recent opens books in the current window. The arrow next to an entry opens the books in a new window. If the books are already open in a different window, Kabacus brings that window to the front. When you start Kabacus again, each window from the last session opens again at the same place. To see Welcome instead, use Settings → When Kabacus Starts."),
      p("When you open books again, Kabacus shows them immediately as they were the last time. At the same time, it gets the current books and then shows them. While it gets them, the window shows that it is busy. If Kabacus cannot get the current books, for example when the server is not available, it shows the last copy with a message, and you cannot write. Kabacus does a check of each change against the current books before it saves the change."),
      p("Kabacus keeps this last copy on your device, in your user account. Each set of books and each person has a different copy. When you sign out, Kabacus deletes the copy. The copy is not a backup."),
      h2("Amounts are exact"),
      p("An amount is a whole number with a number of decimal places. Kabacus never uses floating point. If a write has more decimal places than its commodity allows, Kabacus refuses it. Kabacus never rounds an amount."),
      h2("Descriptions and numbers"),
      p("A description cannot contain a line break or a semicolon. Thus a description cannot look like postings or tags in the journal text. Kabacus gives each transaction a number when it first writes it. The number never changes, also when you edit the transaction."),
    ],
  },
  {
    slug: "accounts",
    group: "Everyday use",
    title: "Accounts and their kinds",
    summary: "How Kabacus finds the kind of an account from its name.",
    blocks: [
      p("Kabacus has no monthly budgets. Each account has a kind. Kabacus finds the kind from the account path with a table of rules in the server configuration. The first rule that matches is the rule that applies."),
      ul(
        "assets:bank:checking is money.",
        "assets:bank:checking:insurance is a reserve (a fund) in that bank account.",
        "assets:bank:checking:card-visa is the reserve of a card.",
        "assets:receivable:<person> is the money that a person owes you. liabilities:payable:<person> is the money that you owe them.",
        "liabilities:credit-card:visa is a card. liabilities:loans:* and liabilities:mortgage:* are loans.",
        "assets:clearing:<name> is a clearing account. It holds a payment until you record its split.",
        "The other kinds are non-liquid, income and expense.",
      ),
      h2("Clearing accounts"),
      p("A clearing account holds money between a payment and its split. For example, the bank pays the mortgage company. Later, the statement divides the payment into interest, principal and escrow. Record the payment from the bank into the clearing account. Then record the split from the clearing account. When you record all of the split, the balance of the clearing account is zero."),
      p("Money in a clearing account is not Cash on Hand, because it already left the bank. On the balance sheet, a clearing account is an asset. In the income statement, principal that you pay from a clearing account is cash. Cash flow shows clearing accounts as one group. You cannot reconcile a clearing account, because it has no statement."),
      h2("Hidden accounts"),
      p("Accounts does not show a clearing account that has a balance of zero. Turn on Show all to see all accounts. Each device keeps this setting. The transaction form, search and the reports always show all accounts."),
      p("A reserve that is empty and has no due date moves to History, below the list of reserves. A fund without a plan has no due date, so it also moves to History when it is empty."),
      h2("Friendly names"),
      p("Tags on an account give friendly names: ynab-account: for accounts and ynab-envelope: for categories. A tag never sets the kind of an account."),
      h2("Warnings"),
      p("Kabacus shows a warning on Overview for each of these conditions: an account that no rule matches, a reserve with a balance less than zero, a card reserve that does not agree with its card, and a clearing account that holds money for more than 30 days. The warning has the one action that corrects the condition. A warning never stops a write."),
{
      "type": "h2",
      "text": "Balances, homes and physical accounts"
},
{
      "type": "p",
      "text": "The exclusive balance of an account includes only its own postings. The inclusive balance also includes its subaccounts. For a money account, the exclusive balance is the free money and the inclusive balance is the bank balance. Each fund and card reserve has a home money account."
},
{
      "type": "p",
      "text": "Synthetic is a property that is separate from the account kind. Accounts are real by default. Reserves are synthetic by default. physical_home identifies the real account that holds the money. To change an account from real to synthetic, or from synthetic to real, is a rewrite. This change does not move money and does not change the kind of the account. Never use it to hide a bank transfer."
},
{
      "type": "links",
      "slugs": [
            "glossary",
            "server-operations"
      ]
}
    ],
  },
  {
    slug: "transactions",
    group: "Everyday use",
    title: "Recording and changing transactions",
    summary: "The Add chooser, previews, edits in place, voids and conflicts.",
    blocks: [
      h2("Find transactions"),
      p("Open Accounts to see the balances of your bank and credit accounts. Bank balances include the money that you set aside. Open Satchels to see the balance of each satchel. To see transactions from all accounts, choose All transactions on Accounts. If the category warning shows, choose Fix. Kabacus then shows only the transactions that do not have a category. Open a transaction to edit its category."),
      p("In a register, money that comes in is green and money that goes out is red. The register of a category, for example Categorize, shows each amount from the side of your money. Thus, a paycheck is positive and green, and a purchase is negative and red. All transactions shows what came in or went out of your bank and credit accounts."),
      h2("Add"),
      p("Add is one chooser. Each choice has the name of what happened: spent, received, transfer, set aside, pay a card, split with someone, settle up with someone, or postings for full control. Press a key from 1 to 8 to choose. If you used a payee before, the form fills in values from the last transaction with that payee. Account pickers show the most likely accounts first."),
      ul(
        "Card purchase: in Spent, set From to a card. The form changes to a card purchase, and it adds the reserve lines of the card for you. To go back, choose Switch to Spent. Record purchase on Credit opens the same form.",
        "New category: in Spent, type a category that does not exist. The form tells you that the category is new. When you save, Kabacus adds the category in the same revision.",
        "An account picker opens on the groups of the account tree. It starts at the group of the current account. When money came in and has no category yet, the From picker starts at the top, where Income is. A breadcrumb lets you go back up. When you type, the picker searches all groups and shows the group of each result.",
      ),
{
      "type": "image",
      "src": "/screenshots/add-chooser.webp",
      "alt": "The Kabacus Add chooser, with eight kinds of transaction and the keys 1 to 8",
      "caption": "The Add chooser in the web app. Each choice tells what it records. Press its number to choose it.",
      "width": 1440,
      "height": 1000
},
      h2("Preview, then save"),
      p("Before each write, Kabacus shows a preview from a dry run. The preview shows the balances before and after the change, the change in Cash on Hand, the text of the transaction and if the books balance. When you save, Kabacus writes the transaction as one new numbered revision and closes the form. The revision shows in Activity."),
      h2("Edit in place"),
      p("Click a transaction to edit it. When you save, Kabacus replaces the transaction. The transaction keeps its number, comments, tags and assertions. If you remove a posting that has a balance assertion, you get an error. Kabacus does not remove the posting silently. If you save without a change, Kabacus writes nothing."),
      p("A card purchase opens in the card purchase form, with the fields Card, Category and Paid from. When you save, the reserve lines of the purchase change with it. View as raw postings shows the transaction as plain postings. On a wide screen, it is a button in the header of the form. On a phone, it is an item in the overflow menu."),
      p("When you choose the satchel that paid, each satchel shows its balance and its due date. Satchels with enough money for the amount come first. Then the satchel with the due date nearest to the date of the transaction comes first. Satchels with no due date come after the satchels with a due date. An empty satchel with no due date or a due date before today shows below, under History. Fix reserve lines uses the same order with the date of today. The From and To fields of an edit show the satchels in the same way."),
      h2("Void"),
      p("A void adds a reversal with the date of today. The original transaction does not change. Both transactions show in the registers, and their sum is zero. You cannot revert a revision. The history only gets longer."),
      h2("Conflicts"),
      p("Kabacus compares each save with the revision that your preview used. If a person or a process changed the books after your preview, you get a conflict. The conflict tells who made the change. Kabacus never writes over the other change."),
      h2("Not yet in the app"),
      ul("Rewrites in the app to delete, rename or change balance assertions.", "A choice of ledgers when one database has more than one."),
{
      "type": "h2",
      "text": "Examine a real preview"
},
{
      "type": "image",
      "src": "/screenshots/preview.webp",
      "alt": "The Kabacus Spent form next to the preview of a balanced transaction",
      "caption": "A grocery purchase of $64.12 from Checking. The preview shows the journal text, the revision that Kabacus checked against, and the change to Cash on Hand and to each account.",
      "width": 1440,
      "height": 1000
},
{
      "type": "h2",
      "text": "Choose the correct operation"
},
{
      "type": "table",
      "columns": [
            "What happened",
            "Choose",
            "Check"
      ],
      "rows": [
            [
                  "Cash or bank purchase",
                  "Spent",
                  "The expense category, and the free money or reserve that paid."
            ],
            [
                  "Income arrived",
                  "Received",
                  "The money account that gets the money, and the income account."
            ],
            [
                  "Credit card purchase or refund",
                  "Spent, with From set to the card",
                  "The card and the source (reserve or free money). The form keeps the reserve lines together."
            ],
            [
                  "Money moved from one bank to a different bank",
                  "Transfer",
                  "The transfer occurred in the real world before. Kabacus only records it."
            ],
            [
                  "Keep money for a purpose, in the same bank",
                  "Set aside",
                  "The source has enough money for the amount on the selected date and on each day after it."
            ],
            [
                  "Pay the credit card bill",
                  "Pay a card",
                  "The payment uses the reserve of the card."
            ],
            [
                  "Share a cost with a person",
                  "Split with someone",
                  "The receivable or payable of the person, and your share."
            ],
            [
                  "You paid a person back, or a person paid you",
                  "Settle up with someone",
                  "The direction of the money, and the bank account that it went from or to."
            ],
            [
                  "You must write the accounting entries yourself",
                  "Postings",
                  "All accounts are declared, all amounts are exact and the entries balance."
            ]
      ]
},
{
      "type": "h2",
      "text": "Refunds and duplicate transactions"
},
{
      "type": "p",
      "text": "For a card refund, use a card purchase with a negative amount. Send the money back to the source that paid. If you think that a transaction is missing, first search for the payee and examine the register. Then add the transaction. If you record the same payment two times, the books change two times."
},
{
      "type": "links",
      "slugs": [
            "ledger-rules",
            "troubleshooting"
      ]
}
    ],
  },
  {
    slug: "cash-on-hand",
    group: "Everyday use",
    title: "Cash on Hand",
    summary: "The money that you can spend now, and how Kabacus calculates it.",
    blocks: [
      p("On Overview, look at In your pocket to see how much you can spend now. Look at Satchels to see the money you set aside for a purpose. Open Satchels to see all of them. In the accounting tools, a satchel is called a reserve or a fund."),
      p("For example, you have $100 in Checking. You put $30 in a satchel for your electricity bill. Checking still has $100. You now have $70 in your pocket. The $30 stays in Checking until you pay the bill."),
      p("Look for the stitched pocket at the top of Overview. Each bag outline marks a satchel. For each bill, enter a target and a due date so Kabacus can show you how much you still need."),
      p("Overview shows the next unpaid bill due today or later that needs more money. For example, your electricity bill is $252 and you have $220 in its satchel. You still need $32. Select the notice to open Satchels. The notice does not move money. When you set aside the $32, the amount in your pocket decreases by $32."),
      p("Kabacus skips paid and archived bills and bills without a target or due date. Check your other bills before you spend the money in your pocket."),
      p("Kabacus does the calculation for you. If the amount in your pocket is negative, the minus sign shows a shortfall. For example, −$12 means you are $12 short. Select How it’s worked out to see the amounts."),
      p("Cash on Hand is the free money that stays after Kabacus subtracts reserves, card reserves and money that people owe you. Kabacus shows it for today. You can select a different day. A transaction with a future date counts from its date."),
      code("Cash on Hand = Money on Hand − Future Allocations − Receivables"),
      p("An overdrawn reserve keeps no money. You spent its overdraft from the free money of the account, so Kabacus subtracts the overdraft from that free money. A card reserve below zero works in the same way. This usually occurs when you record a card payment without the purchases that it paid. It also occurs when you pay more than the card owes. Kabacus subtracts the shortfall from the free money of the bank account, and the negative-reserve warning shows the name of the card."),
      h2("Where you see Cash on Hand"),
      ul(
        "Overview shows Cash on Hand under In your pocket. The amount does not include money set aside for card payments.",
        "Available by account shows the free money in each bank account. Satchels and Credit show money you set aside and what you owe. The reserve of a card has the label Set Aside for Credit Card Payments.",
        "Overview shows monthly Cash flow and Income statement charts. They show the current month up to today and the 11 months before it. Open Details to see the exact amounts. The Cash flow chart adds the increases and decreases in Cash on Hand. Its net amount is equal to the change from the start to the end of the period.",
        "Each preview shows how a change will change Cash on Hand.",
      ),
{
      "type": "h2",
      "text": "Read the Overview"
},
{
      "type": "image",
      "src": "/screenshots/overview.webp",
      "alt": "The Kabacus Overview with Available to spend, free money by account, reserves and a credit card",
      "caption": "Sample books in the web app: $18,288.84 is available to spend. There are two reserves and an Everyday Visa. The reserve of the card is equal to the amount that the card owes.",
      "width": 1440,
      "height": 1000
},
{
      "type": "h2",
      "text": "Worked calculation"
},
{
      "type": "code",
      "text": "Money on Hand        $20,067.67\nFuture Allocations   −$1,736.75\nReceivables             −$42.08\nCash on Hand         $18,288.84"
},
{
      "type": "p",
      "text": "In the sample books, Checking has $11,325.59 at the bank. Of this, $9,588.84 is free, $60 is in Car insurance, $1,500 is in Winter trip and $176.75 is set aside for the Everyday Visa. Savings has $8,700, and all of it is free. Future Allocations are the two reserves and the card reserve. A friend owes $42.08 for shared groceries. Money on Hand includes this amount, but you cannot spend it yet. The reserve of the card already covers the card debt, so Kabacus does not subtract the debt a second time."
},
{
      "type": "links",
      "slugs": [
            "bookkeeping-example",
            "troubleshooting"
      ]
}
    ],
  },
  {
    slug: "reserves",
    group: "Everyday use",
    title: "Satchels",
    summary: "How to set money aside for later, release it and move it between satchels.",
    blocks: [
      p("Open Satchels. On Money I’ve Set Aside, choose Put money in a satchel to add money or Make a new satchel to start one. If the buttons need more space, they show Put In and New. On Android and iOS, open More and choose Manage satchels to make changes. Each satchel has its own funding account and balance. A due date, a target amount and a default expense category are optional. A new satchel starts at zero. The target shows how much you plan to set aside. Amounts on a satchel show the currency symbol before the digits, for example $3.00 of $40.00 set aside."),
      p("Kabacus checks for satchels with the same name, bank account and due date. It ignores capital letters and spaces at the start and end of the name. It skips archived satchels and satchels without a due date."),
      p("For example, you make a Mortgage satchel in Checking for June 1. A schedule then makes another Mortgage satchel in Checking for June 1. Overview shows Possible duplicate. A Mortgage satchel for July 1 does not cause this warning."),
      p("Select Review to compare the amounts. Recurring identifies a satchel that a schedule made. One-time identifies one you made yourself. If you need both, select Keep both. If more than two match, select Keep all. This saves your choice for these satchels and does not move money. A new match shows another warning."),
      p("When you make a satchel yourself, Review shows a possible duplicate before you save. Change the name or due date, cancel, or keep both. To change an existing satchel, open Satchels and edit it."),
      p("Kabacus sorts satchels by due date, with the nearest date first. Satchels without a due date are last. A due date is a plan, not a deadline, so a satchel is never overdue. An empty satchel moves to History when you paid it, when its due date is past or when it has no due date. History is a collapsed section below the list. A satchel that has money in it stays in the list. Search finds satchels by name, account or category. It also finds satchels in History."),
      ul(
        "To put money in a satchel, choose Set aside. To change the name, category, target or due date of a satchel, choose Edit satchel.",
        "To spend money that you set aside, use Add and select the satchel in the transaction. If you set aside $50 and spend $47 from it, the satchel still holds $3.",
        "To move the remaining balance back to your pocket, choose Return to pocket. Before you save, examine the change to Cash on Hand.",
        "Existing satchels keep their balances and history. Use Edit satchel to change the details of a satchel or to add a due date to an existing satchel.",
        "In MCP, cash_on_hand returns duplicate_satchels when matches exist. To keep a group, pass its ids to manage_reserve with action keep_satchels. Preview the change first. For a new satchel, create with keep set to true also accepts the match when you save.",
        "In MCP, list_reserves gives the ID of each reserve. Use these IDs with manage_reserve and free_reserve.",
        "When you use the update action in manage_reserve, include only the plan fields that you want to change. Fields that you do not send keep their values. To clear the category, target or due date, send null.",
        "To remove a reserve from the active lists, use the archive action in manage_reserve. The reserve must be empty and must have no payments or future postings. Its account and postings stay in the register.",
      ),
      h2("Recurring"),
      p("Open Recurring to manage schedules. A schedule makes empty satchels. Each row shows the repeat rule, the next date on which Kabacus makes a satchel, and an Active toggle. The editor shows the next due dates."),
      ul(
        "Choose a first due date and a rule: daily, weekly, monthly, yearly or on specific dates. A weekly rule can use more than one weekday. A monthly rule can use a day number, the last day, or a weekday in a position, for example the second Tuesday. A yearly rule uses a month and a day.",
        "If a month is too short for the day number, Kabacus uses the last day of that month. A yearly rule on February 29 uses February 28 in other years. If a month does not have the selected weekday position, the rule skips that month.",
        "A schedule can continue with no end. It can also stop at a last due date, which is included, or after a number of satchels, which includes the first. A schedule on specific dates stops after its last date.",
        "When you save an active schedule, Kabacus makes its first satchel immediately. Kabacus makes the next satchel on the day after the due date of the last one. For example, a schedule for every second Friday with a due date of June 5 makes its June 19 satchel on June 6. The June 5 satchel stays available.",
        "To stop the schedule for a time, turn Active off. When you turn it on again, Kabacus makes the first satchel with a due date of today or later. Dates skipped while paused do not count toward the limit of satchels. If a schedule stayed active while its books were not available, Kabacus makes the missed satchels when the books are available again.",
        "When you change the default values of a schedule, Kabacus also changes its linked satchels in the same funding account. This applies only to satchels that are empty and have no payments or future postings. If the new rule removes a date, Kabacus archives the applicable satchel. On an active schedule, if you move the first due date earlier, Kabacus can make that satchel when you save.",
        "In MCP, examine the response to an edit for warnings about reserves that you must review. Kabacus possibly made older reserves before it recorded their schedule ID. To edit or archive one of these reserves, use the ID of the reserve after you review it.",
        "If the MCP response shows scheduler_due, the background scheduler can make a reserve and move the head before your next write. Schedules that ended stay in Recurring. You can extend them and make them active again.",
        "In MCP, list_schedules gives schedule IDs and their status. Use schedule IDs with manage_schedule to edit, start or pause a schedule.",
      ),
      h2("Choose an item, then read its details"),
      p("Accounts, Satchels, Credit, Loans and People use one list-and-detail layout in the KDE app and the web app. On a desktop or tablet, the list is on the left and the details are on the right. The first row is open when the page opens. On a phone, tap a row to open its details. To go back to the list, use Back. Recurring uses the same layout."),
      p("Use Search in the details to find satchels or schedules for the selected account. Make a new satchel and New schedule use that account as the first funding account."),
{
      "type": "image",
      "src": "/screenshots/set-aside.webp",
      "alt": "The Kabacus Set money aside form, which moves $250 from Checking into the Winter trip reserve, with its preview",
      "caption": "This sets aside $250 for a trip. Each field shows the free money of Checking and the balance of the reserve below it. The preview shows that Cash on Hand decreases by $250. The bank balance does not change.",
      "width": 1440,
      "height": 1000
},
      p("When you move money from one bank account to a different bank account, this is a real transfer. Record it only after it occurred at the bank."),
{
      "type": "h2",
      "text": "The effect on the money that you can spend"
},
{
      "type": "p",
      "text": "When you set aside $100, Cash on Hand decreases by $100. The balance of the bank does not change. When you release the $100, the free money comes back. When you move money between two reserves in the same bank account, Cash on Hand and the bank balance do not change. When you spend $100 from a reserve that has the money, Cash on Hand does not decrease again."
},
{
      "type": "h2",
      "text": "Make sure that the date and the bank account are correct"
},
{
      "type": "p",
      "text": "The source must have enough money for the reserve at the end of its date and on each day after it. This includes future spending that you recorded before. If the bank accounts are different, you must do a real transfer, also when both reserves are synthetic. Kabacus cannot do the transfer. Record the transfer only after it occurred."
},
{
      "type": "links",
      "slugs": [
            "bookkeeping-example",
            "troubleshooting"
      ]
}
    ],
  },
  {
    slug: "credit-cards",
    group: "Everyday use",
    title: "Credit cards",
    summary: "Card reserves, purchases, payments and fixes in one revision.",
    blocks: [
      p("Each card has a reserve in the bank account that pays the card. The reserve is always equal to the amount that the card owes."),
      ul(
        "A card purchase moves money into the reserve of the card. The money comes from free money or from the reserve that pays for the purchase.",
        "A card payment spends the reserve. If you pay more than the card owes, the card has a credit and its reserve goes below zero. Kabacus counts a reserve below zero as zero. Thus, the overpayment comes from free money and Cash on Hand decreases. Overview shows a warning until you correct it.",
        "If you write a card transaction without its reserve lines, Kabacus saves it. But Kabacus marks it as unreserved until you correct it.",
      ),
      p("The Credit page shows each card. Select a card to see what it owes, its reserve and the amount that you must still reserve. The primary action is Record purchase, and Pay card is next to it. Add all reserve lines shows only when the card has unreserved lines. It corrects all of them in one revision. In the sidebar, Credit has a card icon."),
{
      "type": "image",
      "src": "/screenshots/credit.webp",
      "alt": "The Kabacus Credit page. The Everyday Visa owes $176.75 and its reserve is equal to this amount.",
      "caption": "The Credit page. The Everyday Visa owes $176.75, and its reserve has the same amount. No amount stays to reserve.",
      "width": 1440,
      "height": 640
},
{
      "type": "h2",
      "text": "Record a purchase and a payment"
},
{
      "type": "ol",
      "items": [
            "Choose Record purchase on Credit, or choose Spent and set From to the card. Enter the category, the amount and the source of the money: free money or a reserve.",
            "Make sure that the preview shows the card debt and the related reserve movement.",
            "To change a purchase that you recorded, open it. It opens in the same form, and its reserve lines change with it.",
            "On Credit, compare the amounts for owes, reserve and still to reserve.",
            "After the bank pays the card, use Pay a card. This spends the reserve and does not decrease Cash on Hand again."
      ]
},
{
      "type": "image",
      "src": "/screenshots/card-purchase.webp",
      "alt": "The Kabacus card purchase form for a dinner of $42.60 on the Everyday Visa, with its preview",
      "caption": "A card purchase that starts from Spent. The preview shows four lines: the expense, the debt of the card, and $42.60 that moves from the free money of Checking into the reserve of the card.",
      "width": 1440,
      "height": 1000
},
{
      "type": "h2",
      "text": "Correct differences carefully"
},
{
      "type": "p",
      "text": "Examine unreserved transactions. Add the missing reserve lines in the same transaction. One batch can correct many transactions in one revision. If their total is not equal to the difference, look for money that moved directly into or out of the card reserve. Before you add reserve corrections with earlier dates, examine older exclusive assertions. Inclusive bank assertions include reserves, so they are not affected."
},
{
      "type": "links",
      "slugs": [
            "troubleshooting",
            "reconcile"
      ]
}
    ],
  },
  {
    slug: "loans",
    group: "Everyday use",
    title: "Loans and mortgages",
    summary: "Loan accounts, and how Kabacus reports principal.",
    blocks: [
      h2("Read your loan balances"),
      p("The Loans page shows each loan or mortgage and the amount that you owe. Select one to open its register next to the list. On a phone, the register opens over the list."),
      p("The income chart on Overview counts loan principal that you paid as spending, and subtracts it from net income. Loan money that you receive shows in cash flow. In Reports, the Income statement shows principal separately when you select Count loan principal as money spent."),
      p("Special pages for mortgages and installment loans are not available yet."),
    ],
  },
  {
    slug: "people",
    group: "Everyday use",
    title: "People and shared expenses",
    summary: "Receivables, payables, shared costs and statements.",
    blocks: [
      p("Each person has a receivable and a payable. The receivable is what the person owes you, and it is never below zero. The payable is what you owe the person, and it is never above zero. When you pay a person, the money first decreases what you owe them. Then it increases what they owe you."),
      ul(
        "To record a shared cost, use “split with someone” in Add.",
        "When money goes from one person to the other, use “settle up with someone”. Choose if you paid them or they paid you. Then choose the bank account that the money left or went into. Kabacus first decreases one side, and then increases the other side.",
        "Select a person to open their net statement. It starts at the start of last year. The statement has From, To and Open items only.",
        "You can export a statement as CSV or PDF. The app and MCP clients make the same files.",
        "Receivables activity is also a report.",
      ),
{
      "type": "h2",
      "text": "Keep shared costs separate from income"
},
{
      "type": "p",
      "text": "A repayment clears a receivable. It is not salary. The principal of a loan payment changes the liability, not an expense. If a co-owner pays a share of the principal, do not record the receivable against your interest or expense category. After each shared transaction, examine the net statement of the person."
},
{
      "type": "h2",
      "text": "Settle and make sure that it is correct"
},
{
      "type": "ol",
      "items": [
            "Open People and examine what the person owes or what you owe them. People with a zero balance possibly do not show in summary lists.",
            "Use Settle up with someone to record the real repayment, with the date on which it occurred.",
            "Open the statement. Examine its running balance and the open items that stay.",
            "If you must share the statement, export it as CSV or PDF."
      ]
},
{
      "type": "links",
      "slugs": [
            "bookkeeping-example",
            "reports"
      ]
}
    ],
  },
  {
    slug: "reports",
    group: "Everyday use",
    title: "Reports",
    summary: "The reports and what they count.",
    blocks: [
      p("The Reports page in the two apps has three reports for a month: Cash flow, Income statement and Categories. Overview shows monthly charts for Cash flow and Income statement. People has the statement of each person. kabacus-cli report and MCP clients can get all reports:"),
      ul(
        "Income statement. It shows loan principal as equity conversion.",
        "Balance sheet (command line and MCP).",
        "Spending by category.",
        "Cash on Hand over time, and a cash flow bridge from Cash on Hand on one day to Cash on Hand on a different day.",
        "Receivables activity (command line and MCP).",
      ),
      p("In Cash flow, select a commodity. The cash amounts in the lines add up to the change in Cash on Hand for that commodity. The lines and the statement show Exchanged to other commodities. The amount is negative for the commodity you pay and positive for the one you receive. For example, if you exchange 300.00 USD for ETH, the USD report shows −300.00 USD. The ETH report shows the exact amount of ETH you receive. A separate fee goes to its expense account."),
      p("Each report counts all transactions. This includes voided transactions and their reversals, as in the balance reports of hledger. hledger shows income and equity as negative amounts. Kabacus shows them as positive amounts in a neutral color. The color of an amount shows its sign."),
      p("In the web app, select a month to view the report. If the report does not load, select Retry. The selected month and filters stay in place."),
      p("kabacus-cli report shows the reports as JSON. With --csv, it shows a table."),
{
      "type": "h2",
      "text": "Choose the report for your question"
},
{
      "type": "table",
      "columns": [
            "Question",
            "Report"
      ],
      "rows": [
            [
                  "What money came in, and what money did I spend?",
                  "Income statement. A principal repayment is equity conversion."
            ],
            [
                  "What do I own, and what do I owe?",
                  "Balance sheet, from kabacus-cli report or MCP."
            ],
            [
                  "What did I spend money on?",
                  "Spending by category."
            ],
            [
                  "How did the money that I can spend change?",
                  "Cash on Hand history, or a cash flow bridge between two days."
            ],
            [
                  "What money do people still owe me?",
                  "Receivables activity and the statement of each person."
            ]
      ]
},
{
      "type": "p",
      "text": "Before you compare reports, make sure that the period and the as-of date are correct. A transaction with a future date changes balances from its date. Kabacus includes a reversal with its original transaction. If you hid one of them, the total would be different."
},
{
      "type": "links",
      "slugs": [
            "cash-on-hand",
            "people"
      ]
}
    ],
  },
  {
    slug: "reconcile",
    group: "Everyday use",
    title: "Reconcile an account",
    summary: "Compare an account with a statement, and record that they agree.",
    blocks: [
      ol(
        "Open the register of a bank, card, loan or investment account, and choose Reconcile….",
        "Enter the date and balance of the statement.",
        "If there is a difference, Kabacus shows the transactions that possibly cause it. Open them and mark the cleared transactions.",
        "When the amounts agree, write the balance check.",
      ),
      p("A balance check is an assertion that is true at the end of its day. If a later change would make it false, Kabacus refuses the change. The message gives the account, the day, the asserted amount and the calculated amount. Assertions on money accounts include reserves. Thus, when you move money into a reserve, the assertion stays true."),
{
      "type": "h2",
      "text": "If the difference is not zero"
},
{
      "type": "p",
      "text": "Before you change amounts, examine the statement date, the opening balance, duplicate payments, missing fees, refunds and the cleared status. A transaction that Kabacus shows is a possible cause, not a proof. Do not add an adjustment only to make the difference zero."
},
{
      "type": "h2",
      "text": "After the amounts agree"
},
{
      "type": "p",
      "text": "The balance assertion keeps the agreed balance at the end of the day. If Kabacus refuses a later edit, examine the assertion in the message and the transaction that it affects. A change to an assertion is a gated rewrite. The history keeps the earlier version."
},
{
      "type": "links",
      "slugs": [
            "ledger-rules",
            "troubleshooting"
      ]
}
    ],
  },
  {
    slug: "history",
    group: "Everyday use",
    title: "Activity and history",
    summary: "Revisions, who made them, differences, and how to read the books at an earlier time.",
    blocks: [
      p("Each write is one numbered revision (1, 2, 3, …). There are no commits or hashes. Each revision records who made it: the app, kabacus-cli, an MCP client or the signed-in user. If an assistant made it, the revision also records the name of the agent. It also has a summary of one line with the name of the transaction."),
      ul(
        "The Activity page shows all revisions, with the newest first. It shows who made each revision and when, in your local time. It opens the transaction that the revision wrote. You can filter it to this app, kabacus-cli, MCP or external edits.",
        "Each revision can show as a diff of the text of the books.",
        "You can read the books as they were at each revision.",
        "Rewrites are delete, a full rewrite, declare, rename or remove an account, and a change to a balance assertion. Three gates hide them: the host must allow them, you must have the ledger-rewrite role, and the app must have them on. Also then, the history keeps the earlier versions.",
      ),
{
      "type": "image",
      "src": "/screenshots/activity.webp",
      "alt": "The Kabacus Activity page with numbered revisions and their summaries",
      "caption": "Activity in the sample books. Each revision has a number, a summary of one line with the name of the transaction, who made it and when.",
      "width": 1440,
      "height": 1000
},
{
      "type": "h2",
      "text": "Revisions are not transaction numbers"
},
{
      "type": "p",
      "text": "A batch can change many transactions in one revision. When you edit #12, it stays transaction #12, but Kabacus makes a new revision. A conflict, or a save without a change, does not make a revision. Use the diff to see what changed. Use the transaction number to find the entry."
},
{
      "type": "links",
      "slugs": [
            "backup-and-recovery",
            "cli-reference"
      ]
}
    ],
  },
  {
    slug: "ai-assistant",
    group: "Everyday use",
    title: "The AI assistant",
    summary: "Ask about your books, record changes that you approve, see warnings and suggestions, and get categories for an import from an AI service that you choose.",
    blocks: [
      p("Kabacus can use an AI service that accepts the OpenAI chat completions API. Many services do this, for example OpenAI, Anthropic Claude, DeepSeek and xAI Grok, and also a model that you run yourself. You supply the address, the model and your API key. Kabacus does not include an AI service."),
      h2("Set it up"),
      ol(
        "Go to Settings → AI assistant.",
        "Enter the service address (for example https://api.openai.com/v1), the model and your API key.",
        "Select Save. The status shows “Uses your own AI service.”",
      ),
      p("A server can also have one AI service for all its users. Then you do not have to enter one. Your own settings are more important than the server's: when you enter a service, Kabacus uses it and not the server's. Use the server's AI service removes your settings. To stop the assistant for you only, clear Use the AI assistant."),
      p("If the server administrator turns off the server's AI service, your own service continues to work. The administrator cannot stop you from using your own service."),
      p("Each person has their own settings for each set of books. Kabacus does not put them in an export or a copy of the books. Kabacus does not show a saved key again. It sends a key only to the address that you entered it for: if you change the address, enter the key again."),
      h2("What Kabacus sends"),
      p("Kabacus sends data from your books to the service: account names, balances and the transactions that the assistant reads. Use only a service that you trust with this data. The assistant can change the books with your permissions, as an AI app that uses Kabacus over MCP can."),
      p("On a server, your own service address must be a public HTTPS address. This prevents access to the server's private network. With local books, a service on your own computer (for example http://localhost:11434/v1) is also permitted."),
      h2("Ask about your books"),
      p("Open Assistant and write a question, for example “How much did we spend on groceries in October?”. The assistant uses the tools that it needs, for example accounts, registers, reports, reserves and schedules, and then gives an answer. The answer shows word by word while the service sends it. New conversation starts again. Kabacus does not keep conversations."),
      p("In the web app, select Retry if Kabacus cannot load the Assistant settings. If a request for a reply fails, Kabacus keeps the question and the attached files so you can edit the draft."),
      h2("Attach files"),
      p("Attach file adds a file to your next question, for example a bank statement or a photo of a receipt. You can attach up to four files to one question. Kabacus sends a text file (for example CSV, OFX, QIF or TXT) as text, up to 200,000 characters. It sends an image (PNG, JPEG, WebP or GIF, up to 5 MB) as an image. To read an image, the model must accept images. To remove a file before you send the question, select the remove button on its name."),
      p("The assistant reads the file and can use the tools to record what it shows, for example the transactions of a statement. As with other changes, it tells you what it will do and saves only after you agree."),
      h2("Record changes with the assistant"),
      p("You can also ask the assistant to change the books, for example “Add lunch at Harbor Street Cafe for 18.40 from checking”. The assistant has all the tools that Kabacus gives over MCP: it can do all that an AI app that uses Kabacus over MCP can do, with your permissions. For example, it can add, edit, void and correct transactions, set money aside, record card purchases and payments, import statements and sync your bank. Tools that rewrite the books, for example delete a transaction, are available only when the books let you rewrite them."),
      p("As over MCP, the assistant first does a check of the change and tells you what it will do. It saves the change only after you agree, for example when you write “Yes”. Each change is one change of the books, with your name, so History keeps the earlier version. When the assistant changes the books, the app shows the new books immediately."),
      h2("Warnings and suggestions"),
      p("When the assistant is on, the Overview shows up to five warnings and suggestions, for example a reserve that is short or a bill that is due. Each one has Open, which goes to the account, transaction, import or page that it is about. Dismiss hides it. Kabacus checks the books again only after they change."),
      h2("Categories for an import"),
      p("In the review of a statement import or of a bank sync, Suggest categories asks the assistant for a category for each new transaction. It uses your earlier transactions as examples. A suggestion shows as “Import as Groceries” in the action of the row. Kabacus uses a suggestion only if you select it, and only an expense or income category that the books declare."),
      h2("For server administrators"),
      p("Set the server's AI service in the [ai] section of server.toml:"),
      code("[ai]\nbase_url = \"https://api.openai.com/v1\"\nmodel = \"gpt-4o-mini\"\napi_key = \"sk-...\"\n# enabled = false turns off only the server's service"),
      p("enabled = false turns off the server's service. Users who entered their own service can continue to use it."),
      p("Each request goes to the service with the server's key, so the server's account pays for it. The HTTP API has the assistant's functions. MCP does not have them: an AI app that uses Kabacus over MCP uses its own AI service."),
      { type: "links", slugs: ["transaction-import", "server", "cli-and-mcp"] },
    ],
  },
  {
    slug: "import-export",
    group: "Beyond the window",
    title: "Export to hledger",
    summary: "Export the books as an hledger journal, and start new books without an import.",
    blocks: [
      p("The accounting of Kabacus follows the accounting of hledger. Export writes the books as an hledger journal at any time:"),
      code("kabacus-cli export household.kabacus -o household.journal"),
      h2("Start without an import"),
      p("kabacus-cli and kabacus-server do not import journals now. To move to Kabacus, make new books. Use Postings against equity:opening to record the opening balance of each account on your start day. Then reconcile each account with its statement. Keep your old journal as the record of earlier years."),
{
      "type": "h2",
      "text": "What the export keeps"
},
{
      "type": "p",
      "text": "The current CLI exports hledger journal text. It does not export each historical revision or the original format. Keep a .kabacus copy for the database and the history. Kabacus will let you exchange books as .kabacus files (planned). To see the file-exchange operations in your version, read its help."
},
{
      "type": "links",
      "slugs": [
            "getting-started",
            "reconcile",
            "backup-and-recovery"
      ]
}
    ],
  },
  {
    slug: "web-app",
    group: "Beyond the window",
    title: "The web app and PWA",
    summary: "The same app in a browser or as a desktop shell, and how it is different.",
    blocks: [
      p("The web app has the same destinations, words, order and flows as the KDE app. Thus, if you know one app, you can use the other. A change to one app ships in the other app at the same time. The web app looks different. It has neutral light and dark surfaces with green accents. The KDE app follows your system theme. The two apps have the same red abacus icon."),
      ul(
        "A desktop shell (Tauri) opens files and windows as the KDE app does, with the same File menu.",
        "You can install the PWA. It works offline. After you install it, it can open .kabacus files from the file manager, if the browser supports this.",
        "Books in a browser use the same libraries, compiled to WebAssembly. Chromium saves to the file that you selected. After a restart, it asks one time for each file. Other browsers keep the books in browser storage, and Save a Copy As… downloads them.",
        "Each tab has one set of books.",
        "Settings → About shows the version of the app that you use: the PWA or the build of the desktop shell. It does not show the version of the server.",
        "A server can host the web app at /app/. Then the app opens the books of that server after you sign in.",
      ),
      h2("Open a link to a page"),
      p("Copy the address from your browser to save or share a link to the current page. For example, /app/reports opens Reports. If you select an account, the address also includes that selection. Sign in if the server asks you to do so."),
      p("To open the same page in an installed Kabacus app, select “Open a book in Kabacus.” On a phone, find this link in the menu at the top of the page. The link uses the kabacus: protocol. If the app asks you to connect, check the server address before you continue."),
{
      "type": "h2",
      "text": "Offline use and storage limits"
},
{
      "type": "p",
      "text": "The PWA keeps the files of the app in its cache. It also keeps the last copy of the books that it showed, so that the next start can show them immediately. This copy is not a backup. Local books use the portable engine in the page, and Kabacus writes the full file when you save. If the server stops, shared books do not become an offline copy that you can edit. You can read the last copy. You cannot write until the connection comes back, and Kabacus does not keep writes in a queue."
},
{
      "type": "p",
      "text": "After a Chromium restart, allow the browser to open the file again before you edit. In other browsers, download a copy before you clear the site storage. The desktop shell uses native file access, and it keeps refresh tokens outside the JavaScript workspace. A browser session keeps data in a different way."
},
{
      "type": "links",
      "slugs": [
            "backup-and-recovery",
            "shortcuts"
      ]
}
    ],
  },
  {
    slug: "phone",
    group: "Beyond the window",
    title: "On a phone",
    summary: "Tabs, the Add sheet and how to record with the keypad.",
    blocks: [
      h2("Move around on a phone"),
      p("The KDE app and the web app have the same layout on a phone. Tablets use the desktop layout, with the sidebar as an icon rail."),
      ul(
        "The tabs are at the bottom: Overview, Accounts, Satchels, Credit and More. More shows Loans, People, Reports, Activity, Settings and Books.",
        "The header of each screen shows its title, Back when you can go back, search and an overflow menu. More → Switch Books… opens the Books sheet. Use it to change books or to connect to a server.",
        "Select Add to open the Add sheet with the same eight choices. On the web app on a phone, Add is next to the Overview heading.",
        "To record, you use a full-screen form. Amount is the first field, and you enter it with a numeric keypad. Review shows what changes. Then choose Save.",
        "Accounts, Satchels, Credit, Loans and People open as a list. Tap a row to see its details. Back goes back to the list.",
        "A register shows rows in groups by day. Search is in the app bar. Reconcile, Statement and Void are in the overflow menu.",
        "When you edit, View as raw postings is in the overflow menu.",
        "Touch targets are a minimum of 48 px.",
      ),
{
      "type": "image",
      "src": "/screenshots/phone-overview.webp",
      "alt": "The Kabacus Overview on a phone, with Available to spend, the tab bar and the floating Add button",
      "caption": "The web app on a phone that is 390 px wide. The KDE app has the same tabs and Add button.",
      "width": 780,
      "height": 1688
},
    ],
  },
  {
    slug: "shortcuts",
    group: "Beyond the window",
    title: "Keyboard shortcuts and languages",
    summary: "The keys in the KDE app and the web app, and the available languages.",
    blocks: [
      ul(
        "Ctrl+1 … Ctrl+8 open the destinations. Ctrl+N opens Add. F5 refreshes.",
        "In a browser, some keys belong to the browser. For these, the web app uses N for Add, R for Refresh, / for search and G then 1…8 for the destinations. Each button shows its key.",
        "In the Add chooser, the keys 1–8 select a choice.",
      ),
      h2("Languages"),
      p("The KDE app uses the language that your KDE settings or LANGUAGE set. It has all the languages that the KDE translation teams supply. In right-to-left languages, the full layout is mirrored. Amounts keep the format of the books. Text from the server (its warnings and refusals) is not translated yet."),
      p("The web app has the same languages. It uses the language preferences of your browser, in their order. This includes regional and script variants when they are available. To change the order, change the settings of your browser and reload Kabacus. If none of your languages is available, Kabacus uses English."),
    ],
  },
  {
    slug: "cli-and-mcp",
    group: "Beyond the window",
    title: "Command line and MCP assistants",
    summary: "kabacus-cli, scripts, and how to let an AI assistant work on your books.",
    blocks: [
      p("kabacus-cli is the app without a window. It uses the same libraries. Thus, a script or an assistant gets the same validation, revisions and conflicts as a person."),
      h2("Subcommands"),
      p("info, new, report, export, history, run, commands, mcp, completions and man. Subcommands that read accept --json. --help writes to stdout and exits with 0. A usage error exits with 2 before Kabacus does work. A failure exits with 1."),
      h2("Scripts"),
      p("run does the steps of a script, one step for each command. A step can have a name with “as”, and later steps can use its result. A script is all or nothing, and Kabacus saves it as one revision. Writes are dry runs if you do not use --save. kabacus-cli commands shows all actions."),
      h2("MCP"),
      ul(
        "Headless: kabacus-cli mcp --books FILE serves MCP over stdio for the books that you give. --read-only shows only the tools that read. It never uses the network.",
        "Attached: kabacus-cli mcp --attach PORT controls a running app through its control channel. Thus, you can see each change. To turn the channel on, go to Settings → Automation. It listens on loopback only.",
        "The tools are the same in all places, and they do a dry run by default. Kabacus shows rewrite tools only when you can use them.",
        "A revision through MCP records your user and the name of the agent, for example “jordan.lee via Claude (agent)”. Activity marks it.",
      ),
{
      "type": "h2",
      "text": "Review automation as you review other writes"
},
{
      "type": "p",
      "text": "Read-only MCP shows only the tools that read. Write tools do a dry run by default. But a caller with permission can ask for a real write directly. No confirmation token makes sure that a person reviewed it. Give assistants only the books and permissions that they need. Examine their revisions in Activity."
},
{
      "type": "p",
      "text": "Attached automation is off until you turn it on, and it uses loopback only. When an agent is attached, the sidebar shows it, and Kabacus outlines changed rows for a short time. A browser tab does not open that channel."
},
{
      "type": "links",
      "slugs": [
            "cli-reference",
            "ledger-rules"
      ]
}
    ],
  },
  {
    slug: "server",
    group: "Running a server",
    title: "Running kabacus-server",
    summary: "Shared books through an HTTP API, the web app and an MCP endpoint.",
    blocks: [
      h2("Start and connect"),
      p("kabacus-server serves one ledger to many people and devices. It ships as a container image. The books are in a /data volume (Kabacus makes /data/books.kabacus at the first start) or in PostgreSQL through database_url."),
      code("podman run -d --name kabacus-server --userns=keep-id --read-only --tmpfs /tmp --network none \\\n  -v /path/to/data:/data \\\n  -v \"$XDG_RUNTIME_DIR/kabacus:/run/kabacus\" \\\n  -v /path/to/server.toml:/etc/kabacus/server.toml:ro \\\n  localhost/kabacus-server:latest --auth=none"),
      ul(
        "--auth=none is for one user on one computer, and only over a unix socket. For OAuth or the remote HTTPS listener, configure [auth] and [remote], and remove --auth=none.",
        "Other devices connect through the HTTPS listener with Connect to a Server… in the app. A usual certificate or a private CA is satisfactory.",
        "/mcp serves MCP over streamable HTTP. Clients sign in with the same provider.",
        "The server writes one log line for each request. It writes to the journal if its socket is mounted. If not, it writes to stderr.",
        "To change how account paths map to kinds, set account_kinds in the configuration. The server loads it again on SIGHUP.",
      ),
      p("The container README in the Kabacus repository shows all volumes and settings."),
    ],
  },
  {
    slug: "branded-deployments",
    group: "Running a server",
    title: "Branded deployments",
    summary: "Publish a web app and desktop installers that sign in to the books of one organization.",
    blocks: [
      p("A branded deployment opens at Sign in and connects to the HTTPS server of the organization. After people sign in, they use the usual books interface. The app has one server and one set of shared books. Give each organization its own kabacus-server, its own separate database and its own OAuth client configuration."),
      h2("Make the deployment profile"),
      p("Save a JSON profile outside the source checkout. When you build, set KABACUS_DEPLOYMENT_FILE to its absolute path. The same profile works for the web app, the KDE app and the Tauri app."),
      code(JSON.stringify({ server: "https://books.cedar.example", name: "Cedar Books", accent: "#30645A" }, null, 2)),
      ul(
        "server is the public HTTPS origin. Use the hostname and a port if necessary. The API is at the root and the web app is at /app/.",
        "name is the display name. The sign-in heading uses it.",
        "logo is an optional PNG data URL that starts with data:image/png;base64,. For a web install icon, use a square image of a minimum of 512 × 512 pixels. If you do not give a logo, Kabacus uses its own logo.",
        "accent is an optional #RRGGBB color. The sign-in screen uses it, and it shows next to the logo. The remaining interface uses the light or dark theme of the app.",
      ),
      p("Use a certificate that the devices with the app trust. Configure OAuth on the server. With the provider, register the web redirect at https://books.cedar.example/app/ and the native loopback redirect."),
      h2("Deploy the web app"),
      p("Build the web bundle of the tenant from apps/kabacus-ui. Install the dependencies with npm ci. Then build with the profile."),
      code("KABACUS_DEPLOYMENT_FILE=/absolute/path/cedar.json npm run build"),
      p("Set web_dir to the dist directory that the build makes. With the standard container configuration, mount dist read-only over /usr/share/kabacus/web. Open /app/ on the server of the profile. The server and its identity provider still control which accounts and roles can use the books."),
      h2("Make the KDE package"),
      p("In the KDE build environment, compile the native binary with the same profile."),
      code("KABACUS_DEPLOYMENT_FILE=/absolute/path/cedar.json \\\n  cargo build --release --locked -p kabacus-kde --features gui"),
      p("For a branded package, give the executable and the .desktop file the same unique base name, for example org.cedar.Books and org.cedar.Books.desktop. Set Name, Exec and Icon in the desktop entry to the values of the tenant. Set StartupWMClass to kabacus, and do not include the .kabacus file association. Include the usual Qt and Kirigami dependencies and the Kabacus translation catalogs."),
      h2("Build Tauri installers"),
      p("From apps/kabacus-ui, make the native icons from the PNG of the tenant. Then supply a Tauri configuration override for the identity of the installed app."),
      code("npx tauri icon /absolute/path/cedar-logo.png"),
      code(JSON.stringify({
        productName: "Cedar Books",
        identifier: "org.cedar.books",
        mainBinaryName: "cedar-books",
        bundle: { fileAssociations: [], externalBin: [] },
      }, null, 2)),
      p("Save the override as cedar-tauri.json. Use it to build the usual installer or mobile package for the platform."),
      code("KABACUS_DEPLOYMENT_FILE=/absolute/path/cedar.json \\\n  npm run tauri build -- --config /absolute/path/cedar-tauri.json"),
      p("Use a unique identifier for each brand. Also set it when you start the mobile project. For managed desktop installs, you can also start a generic KDE or Tauri executable with KABACUS_DEPLOYMENT_FILE set when it starts. An embedded profile has priority."),
      { type: "links", slugs: ["server", "signing-in"] },
    ],
  },
  {
    slug: "signing-in",
    group: "Running a server",
    title: "Signing in and roles",
    summary: "OAuth 2.0 / OpenID Connect, roles, and how apps and assistants sign in.",
    blocks: [
      p("Local books do not need a sign-in. A server can use any OAuth 2.0 / OpenID Connect provider. You configure it with the issuer URL and discovery. No part is specific to one provider."),
      h2("Roles"),
      p("Roles come from a claim that you can configure. role_map maps them to ledger-read, ledger-write and ledger-rewrite. A signed-in identity becomes a user in the database. Each revision that the user makes records the user."),
      h2("Apps"),
      p("The app signs in with Authorization Code and PKCE in your system browser. The browser redirects to a loopback port. The app never sees your password. The app gets the issuer and client from the server, so a device needs only the address of the server. The refresh token is in the system keyring, never in the settings. Settings → Account shows who is signed in, and you can sign out there."),
      h2("Assistants"),
      p("MCP clients sign in themselves. /mcp validates bearer tokens in the same way as the API. It sends clients to your issuer through protected resource metadata."),
      h2("When the server is not available"),
      p("You can read the data that was loaded last. You cannot write. The app tries again, with longer waits each time. It never keeps writes in a queue. Local books are always available."),
{
      "type": "h2",
      "text": "Permission denied or the session ended"
},
{
      "type": "p",
      "text": "Find which problem you have: the server is not available, the sign-in ended, or the signed-in user does not have the necessary role. Connect again, or sign in when the app asks. If the operation is not permitted, ask the host to examine the token claim and role_map. Do not turn authentication off to repair a remote sign-in that does not work."
},
{
      "type": "p",
      "text": "A web session in a browser keeps the sign-in and refresh data in browser storage. The provider sets how long it lasts. When you open the app again, it shows your books immediately and renews the session in the background. If the provider does not renew it, the app asks you to sign in again. The native shell uses native token handling. On Linux, refresh tokens use Secret Service. To sign out of the app and to end the SSO session of a provider are two different actions."
},
{
      "type": "links",
      "slugs": [
            "server-operations",
            "troubleshooting"
      ]
}
    ],
  },
];

export function findArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
