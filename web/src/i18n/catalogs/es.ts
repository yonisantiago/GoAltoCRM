import '../../../../server/core/ach-terms'; // bank payments in the United States: ACH instead of SEPA
/** The Spanish catalogs, a chunk per namespace (web/src/i18n/es/<namespace>.ts). */
export default (ns: string) => import(`../es/${ns}.ts`);
