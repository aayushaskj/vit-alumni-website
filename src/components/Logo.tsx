import React from 'react';

const Logo: React.FC = () => {
  return (
    <div className="h-12 md:h-14">
      <img 
        src="/vit-logo.svg" 
        alt="VIT Alumni Association" 
        className="h-full w-auto"
      />
    </div>
  );
};

export default Logo;