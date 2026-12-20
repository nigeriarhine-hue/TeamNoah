import React from "react";
import { Composition } from "remotion";
import { ByteReference } from "./ByteReference";
import { NoahByteUGC } from "./NoahByteUGC";
import { TL } from "./anim";
import { ThumbnailLandscape, ThumbnailShorts } from "./Thumbnail";
import { DontDeleteThat, TL2 } from "./dontdelete/DontDeleteThat";
import { DDThumbLandscape, DDThumbShorts } from "./dontdelete/Thumbnails";
import { ReplacePC, TL3 } from "./replacepc/ReplacePC";
import { RPThumbLandscape, RPThumbShorts } from "./replacepc/Thumbnails";
import { Features, TL4 } from "./features/Features";
import { FTThumbLandscape, FTThumbShorts } from "./features/Thumbnails";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NoahByteUGC" component={NoahByteUGC} durationInFrames={TL.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="ByteReference" component={ByteReference} durationInFrames={1} fps={30} width={2400} height={1600} />
    <Composition id="ThumbnailShorts" component={ThumbnailShorts} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ThumbnailLandscape" component={ThumbnailLandscape} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* Episode 2: DON'T DELETE THAT! */}
    <Composition id="NoahByteDontDelete" component={DontDeleteThat} durationInFrames={TL2.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="DontDeleteThumbShorts" component={DDThumbShorts} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="DontDeleteThumbLandscape" component={DDThumbLandscape} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* Episode 3: I WAS ABOUT TO REPLACE MY PC! */}
    <Composition id="NoahByteReplacePC" component={ReplacePC} durationInFrames={TL3.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="ReplacePCThumbShorts" component={RPThumbShorts} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ReplacePCThumbLandscape" component={RPThumbLandscape} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* Episode 4: 5 things Noah does (quiz + features) */}
    <Composition id="NoahByteFeatures" component={Features} durationInFrames={TL4.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="FeaturesThumbShorts" component={FTThumbShorts} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FeaturesThumbLandscape" component={FTThumbLandscape} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
