import { PhNews24, PH24_FPS, PH24_FRAMES } from "./ph24/PhNews24";
import { AgentExplainer, AG_FPS, AG_FRAMES } from "./agents/AgentExplainer";
import { FiestaMap, FIESTA_FPS, FIESTA_FRAMES } from "./fiesta/FiestaMap";
import { CountrySurvival, COUNTRY_FPS, COUNTRY_FRAMES } from "./countries/CountrySurvival";
import { Composition } from "remotion";
import { Scene3D, scene3DSchema } from "./Scene3D";
import { JunShort } from "./jun/JunShort";
import timeline from "./jun/timeline.json";
import { ScatterShort } from "./scatter/ScatterShort";
import scatterTL from "./scatter/timeline.json";
import { SaleShort } from "./sale/SaleShort";
import saleTL from "./sale/timeline.json";
import { PayslipShort } from "./payslip/PayslipShort";
import payTL from "./payslip/timeline.json";
import { PnpShort } from "./pnp/PnpShort";
import pnpTL from "./pnp/timeline.json";
import { SanglaShort } from "./sangla/SanglaShort";
import sanglaTL from "./sangla/timeline.json";
import { AspinShort } from "./aspin/AspinShort";
import aspinTL from "./aspin/timeline.json";
import { ParrotShort } from "./parrot/ParrotShort";
import { ParrotShort as ParrotShortTL } from "./parrot-tl/ParrotShort";
import parrotTLtl from "./parrot-tl/timeline.json";
import { RosasShort } from "./rosas/RosasShort";
import rosasTL from "./rosas/timeline.json";
import { GuwardiyaShort } from "./guwardiya/GuwardiyaShort";
import guwTL from "./guwardiya/timeline.json";
import { YeloShort } from "./yelo/YeloShort";
import yeloTL from "./yelo/timeline.json";
import { TsinelasShort } from "./tsinelas/TsinelasShort";
import tsinTL from "./tsinelas/timeline.json";
import { PageAvatar, PageCover } from "./brand/Brand";
import { ShoeboxShort } from "./shoebox/ShoeboxShort";
import shoeTL from "./shoebox/timeline.json";
import { TandangShort } from "./tandang/TandangShort";
import tandTL from "./tandang/timeline.json";
import { SantaPamasko } from "./santa/SantaPamasko";
import santaTL from "./santa/timeline.json";
import parrotTL from "./parrot/timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ParrotRamon" component={ParrotShort} durationInFrames={parrotTL.totalFrames} fps={parrotTL.fps} width={1080} height={1920} />
      <Composition id="ParrotRamonTL" component={ParrotShortTL} durationInFrames={parrotTLtl.totalFrames} fps={parrotTLtl.fps} width={1080} height={1920} />
      <Composition id="IsangRosas" component={RosasShort} durationInFrames={rosasTL.totalFrames} fps={rosasTL.fps} width={1080} height={1920} />
      <Composition id="BatangHindiBumabati" component={GuwardiyaShort} durationInFrames={guwTL.totalFrames} fps={guwTL.fps} width={1080} height={1920} />
      <Composition id="PangalawangBaso" component={YeloShort} durationInFrames={yeloTL.totalFrames} fps={yeloTL.fps} width={1080} height={1920} />
      <Composition id="TsinelasNaLagingIsa" component={TsinelasShort} durationInFrames={tsinTL.totalFrames} fps={tsinTL.fps} width={1080} height={1920} />
      <Composition id="ShoeboxLoveStory" component={ShoeboxShort} durationInFrames={shoeTL.totalFrames} fps={shoeTL.fps} width={1080} height={1920} />
      <Composition id="TandangAyawTumilaok" component={TandangShort} durationInFrames={tandTL.totalFrames} fps={tandTL.fps} width={1080} height={1920} />
      <Composition id="SantaPamasko" component={SantaPamasko} durationInFrames={santaTL.totalFrames} fps={santaTL.fps} width={1080} height={1920} />
      <Composition id="PageCover" component={PageCover} durationInFrames={1} fps={30} width={1640} height={624} />
      <Composition id="PageAvatar" component={PageAvatar} durationInFrames={1} fps={30} width={720} height={720} />
      <Composition id="AspinBantay" component={AspinShort} durationInFrames={aspinTL.totalFrames} fps={aspinTL.fps} width={1080} height={1920} />
      <Composition id="SanglaAtm" component={SanglaShort} durationInFrames={sanglaTL.totalFrames} fps={sanglaTL.fps} width={1080} height={1920} />
      <Composition id="PnpSagadSaLoan" component={PnpShort} durationInFrames={pnpTL.totalFrames} fps={pnpTL.fps} width={1080} height={1920} />
      <Composition id="PayslipMachine" component={PayslipShort} durationInFrames={payTL.totalFrames} fps={payTL.fps} width={1080} height={1920} />
      <Composition id="SaleSigns" component={SaleShort} durationInFrames={saleTL.totalFrames} fps={saleTL.fps} width={1080} height={1920} />
      <Composition id="ScatterNearMiss" component={ScatterShort} durationInFrames={scatterTL.totalFrames} fps={scatterTL.fps} width={1080} height={1920} />
      <Composition id="Jun50Pesos" component={JunShort} durationInFrames={timeline.totalFrames} fps={timeline.fps} width={1080} height={1920} />
      <Composition
        id="Scene3D"
        component={Scene3D}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        schema={scene3DSchema}
        defaultProps={{
          title: "Hello, 3D world",
          color: "#7c5cff",
          captionsFile: "captions.json",
          audioFile: "music.mp3",
        }}
      />
      {/* Vertical version for TikTok / Reels / Shorts */}
      <Composition
        id="Scene3DVertical"
        component={Scene3D}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={scene3DSchema}
        defaultProps={{
          title: "Hello, 3D world",
          color: "#ff5c8a",
          captionsFile: "captions.json",
          audioFile: "music.mp3",
        }}
      />
      <Composition id="CountrySurvival" component={CountrySurvival} durationInFrames={COUNTRY_FRAMES} fps={COUNTRY_FPS} width={1080} height={1920} />
      <Composition id="FiestaMap" component={FiestaMap} durationInFrames={FIESTA_FRAMES} fps={FIESTA_FPS} width={1080} height={1920} />
      <Composition id="AgentExplainer" component={AgentExplainer} durationInFrames={AG_FRAMES} fps={AG_FPS} width={1080} height={1920} />
      <Composition id="PhNews24" component={PhNews24} durationInFrames={PH24_FRAMES} fps={PH24_FPS} width={1080} height={1920} />
    </>
  );
};
