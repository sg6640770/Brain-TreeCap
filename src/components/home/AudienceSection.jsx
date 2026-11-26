import AudienceExplainer from './AudienceExplainer';
import SectionHeader from '../common/SectionHeader';

export default function AudienceSection() {
  return (
    <section data-reveal className="bg-mist px-4 py-[62px] sm:px-6 xl:py-[82px]">
      <div className="mx-auto max-w-[1840px]">
        <SectionHeader label="Who it is for" title="Who is BrainTree for?" />
        <AudienceExplainer />
        {/* <p className="mt-8 text-center text-[15px] leading-6 text-[#475775] xl:mt-10">Also open to Indian residents and GCC residents.</p> */}
      </div>
    </section>
  );
}
