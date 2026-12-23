import '../../../../server/core/ach-terms'; // bank payments in the United States: ACH instead of SEPA
/** The English catalogs, a chunk per namespace (web/src/i18n/en/<namespace>.ts). */
export default (ns: string) => import(`../en/${ns}.ts`);
