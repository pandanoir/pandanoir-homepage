import { ExternalLink } from '../../../_components/ExternalLink';
import { ParamsSchema } from '../../parseLangParam';
import { getDictionary } from '../../_dictionaries/getDictionary';
import { locales } from '../../_dictionaries/locales';
import { RichText } from '../../RichText';
import { CopyButton } from '@/app/_components/CopyButton';
import {
  pgpFingerprint,
  signingSubkeyFingerprint,
  pgpKeyUrl,
} from '../../_constants/pgpFingerprint';
import { fetchSignedMessage } from '../../_constants/fetchSignedMessage';
import { verifyPgpScript } from '../../_constants/verifyPgpScript';

const CodeBlock = (props: { children: string }) => (
  <div className="group relative w-min max-w-full rounded-sm bg-gray-300 px-4 py-2 text-gray-900">
    <pre className="overflow-x-auto">
      <code>{props.children}</code>
    </pre>
    <CopyButton
      className="absolute top-1.5 right-1.5 hidden cursor-pointer rounded border border-black p-1.5 group-hover:block"
      text={props.children}
    />
  </div>
);

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VerifyPgpPage({
  params,
}: {
  params: Promise<Record<string, unknown>>;
}) {
  const { lang } = ParamsSchema.parse(await params);
  const [dict, signedMessage] = await Promise.all([
    getDictionary(lang).then((mod) => mod.verifyPage),
    fetchSignedMessage(),
  ]);
  return (
    <>
      <h2 className="text-4xl">Verify PGP</h2>
      <p>
        <RichText
          componentMap={{
            link: (children) => (
              <ExternalLink href={pgpKeyUrl}>{children}</ExternalLink>
            ),
          }}
        >
          {
            dict[
              '<link>pandanoirのPGP公開鍵</link> の検証手順は以下のとおりです'
            ]
          }
        </RichText>
      </p>
      <p className="break-words">
        Primary key: {pgpFingerprint.match(/.{4}/g)?.join(' ')}
      </p>
      <p className="break-words">
        Signing subkey: {signingSubkeyFingerprint.match(/.{4}/g)?.join(' ')}
      </p>
      <p>
        {
          dict[
            'Bashで以下を実行します。独立した一時GNUPGHOMEで公開鍵の完全Fingerprintを照合し、VALIDSIGの署名副鍵と主鍵の組を確認します。失敗時は終了コードが非0になります。'
          ]
        }
      </p>
      <CodeBlock>{verifyPgpScript}</CodeBlock>
      {signedMessage === null ? (
        <p role="status">{dict['署名メッセージの取得に失敗しました']}</p>
      ) : (
        <CodeBlock>{signedMessage}</CodeBlock>
      )}
    </>
  );
}
