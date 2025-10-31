cd .config
sudo mkdir -p lxsession/LXDE-pi
sudo vi lxsession/LXDE-pi/autostart

@lxpanel --profile LXDE-pi
@pcmanfm --desktop --profile LXDE-pi
#@xscreensaver -no-splash
point-rpi

@chromium-browser --start-fullscreen --start-maximized --kiosk --noerrdialogs --disable-infobars --autoplay-policy=no-user-gesture-required http://localhost/candyinator/

unclutter -idle 0