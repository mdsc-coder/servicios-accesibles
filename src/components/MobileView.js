import React from 'react';

import Column from './Column';



const MobileView = ({ columns, onAudioStart, currentPlaying, stopWelcomeAudio, onStartVideoCall, onPqrsfCall, onInformationClick }) => {

  return (

    <div className="mobile-view">

      <div className="mobile-columns">

        {columns.map(column => (

          <Column
  key={column.id}
  title={column.title}
  phoneNumber={column.phoneNumber}
  audio={column.audio}
  isMobile={true}
  columnId={column.id}
  onAudioStart={onAudioStart}
  currentPlaying={currentPlaying}
  stopWelcomeAudio={stopWelcomeAudio}
  isSpecial={column.isSpecial}
  onPqrsfCall={column.onPqrsfCall}
  onStartVideoCall={column.onStartVideoCall}
  onInformationClick={column.onInformationClick}
/>

        ))}

      </div>

    </div>

  );

};



export default MobileView;