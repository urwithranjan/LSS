lssMvcApp.controllerProvider.register('DocHomePopupCtrl', ['$scope', 'commonLssService', '$filter', '$http', function ($scope, commonLssService, $filter, $http) {
    updateTokens();
    $scope.FileName = '';
    $scope.FileDownloaded = false;
    $scope.ValidationMessage = '';
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    var profileData = localStorageService.get("userProfileData");
    var Env = profileData.EnvId;
    $scope.RedirectRMADocID = localStorageService.get("RedirectRMADocID");
    localStorageService.remove("RedirectRMADocID");

    $scope.CloseClick = function () {
        var dialogWindow = window.parent.$('#winDocPopup').data("kendoWindow");
        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
            dialogWindow.close();
    };


    //function to download document detail
    $scope.downloadDocument = function () {

        $.ajax({
            url: checkUserAccesstoDocAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                CompanyTypeCd: localStorageService.get("userProfileData").CompanyTypeCode,
                UserGroupCD: localStorageService.get("userProfileData").UserGroupCode,
                EmployeeID: localStorageService.get("userProfileData").EmployeeId,
                CompanyID: localStorageService.get("userProfileData").CompanyId,
                OfficeID: localStorageService.get("userProfileData").OfficeId,
                DocManFilesID: $scope.RedirectRMADocID,
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {

                $scope.UserHaveAccess = result;
            }
        });

        if ($scope.UserHaveAccess == "True") {
            $http({
                method: 'GET',
                cache: false,
                url: "" + appealdownloaddocument + "?envId=" + profileData.EnvId + "&docmanFileId=" + $scope.RedirectRMADocID + "&DocPop=Y" + "",
                responseType: 'arraybuffer',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                }

            }).success(function (data, status, headers) {

                var octetStreamMime = 'application/octet-stream';
                var success = false;

                // Get the headers
                headers = headers();

                if (headers['content-length'] > 0) {

                    var info = headers['content-type'].split("|");
                    var str = info[0].replace(/~/gi, ' ');
                    var filename = str || 'download.bin';
                    var contentType = info[1] || octetStreamMime;

                    try {

                        $scope.FileName = filename;
                        // Try using msSaveBlob if supported
                        var blob = new Blob([data], { type: contentType });
                        if (navigator.msSaveBlob)
                            navigator.msSaveBlob(blob, filename);
                        else {
                            // Try using other saveBlob implementations, if available
                            var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                            if (saveBlob === undefined) throw "Not supported";
                            saveBlob(blob, filename);
                        }
                        success = true;
                        $scope.FileDownloaded = true;
                    } catch (ex) {
                        $scope.ValidationMessage = "saveBlob method failed with the following exception:" + ex.message;
                        $scope.FileDownloaded = false;
                    }

                    if (!success) {
                        // Get the blob url creator
                        var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                        if (urlCreator) {
                            // Try to use a download link
                            var link = document.createElement('a');
                            if ('download' in link) {
                                // Try to simulate a click
                                try {
                                    // Prepare a blob URL
                                    var blob = new Blob([data], { type: contentType });
                                    var url = urlCreator.createObjectURL(blob);
                                    link.setAttribute('href', url);

                                    // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                                    link.setAttribute("download", filename);

                                    // Simulate clicking the download link
                                    var event = document.createEvent('MouseEvents');
                                    event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                                    link.dispatchEvent(event);
                                    success = true;
                                    $scope.FileDownloaded = true;

                                } catch (ex) {
                                    $scope.ValidationMessage = "Download link method with simulated click failed with the following exception:" + ex.message;
                                    $scope.FileDownloaded = false;
                                }
                            }

                            if (!success) {
                                // Fallback to window.location method
                                try {
                                    // Prepare a blob URL
                                    // Use application/octet-stream when using window.location to force download
                                    var blob = new Blob([data], { type: octetStreamMime });
                                    var url = urlCreator.createObjectURL(blob);
                                    window.location = url;
                                    success = true;
                                    $scope.FileDownloaded = true;
                                } catch (ex) {
                                    $scope.ValidationMessage = "Download link method with window.location succeeded" + ex.message;
                                    $scope.FileDownloaded = false;
                                }
                            }

                        }
                    }

                    if (!success) {

                        // Fallback to window.open method
                        $scope.ValidationMessage = "No methods worked for saving the arraybuffer.";
                        $scope.FileDownloaded = false;
                    }
                    /******************/


                }
                else {

                    $scope.ValidationMessage = "The document does not exist in the system. ";
                    $scope.FileDownloaded = false;
                }


            }).error(function (data, status) {

                $scope.ValidationMessage = "Request failed with status: " + status;
                $scope.FileDownloaded = false;
            });
        }
        else if ($scope.UserHaveAccess == "False") {
            $scope.ValidationMessage = "You do not have access to this document.";
            $scope.FileDownloaded = false;
        }
        else {
            $scope.ValidationMessage = "Document do not exist in the System.";
            $scope.FileDownloaded = false;
        }
        
    }

    $scope.downloadDocument();

}]);
