import { SitePage } from '@/components/SitePage';
import { withBase } from '@/lib/site';

export default function NotFound() {
  return (
    <SitePage
      currentHref=""
      crumbs={[{ label: 'Home', href: '/' }]}
      title="Page not found"
      lead={
        <>
          This address does not exist. Specifications live under{' '}
          <a href={withBase('/oas/')} className="text-text-link underline">
            /oas/
          </a>
          ,{' '}
          <a href={withBase('/arazzo/')} className="text-text-link underline">
            /arazzo/
          </a>{' '}
          and{' '}
          <a href={withBase('/overlay/')} className="text-text-link underline">
            /overlay/
          </a>
          .
        </>
      }
    >
      {null}
    </SitePage>
  );
}
