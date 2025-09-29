lssMvcApp.controllerProvider.register("BannerOptsCtrl", ['$scope', 'commonLssService', '$http', '$state', '$filter', function ($scope, commonLssService, $http, $state, $filter) {
    updateTokens();
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle("Banner Options");
    var Env = localStorageService.get("userProfileData").EnvId;
    var preventAction = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.BannerOptionsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Banner Options Grid Export', 'BannerOptionsGrid'));
    //Set Datasource for the Grid 
    $scope.LoadBannerOptionsGrid = new kendo.data.DataSource({

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                $.ajax({
                    url: getBannerOptionsAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $scope.objData = result;
                    },
                    error: function (result) {

                    }
                });
            }

        },

        schema: {
            model: {
                id: "BANNER_ID",
                fields: {
                    BANNER_ID: {
                        nullable: false,
                    }

                }
            }
        },

        pageSize: $scope.BannerOptionsGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    //Set Grid Column properties
    $scope.BannerOptionsGridOptions.columns = [
        { field: "BANNER_ID", title: $scope.Labels.BOPT_BannerID, attributes: { "class": "textalignright" } },
            {
                field: "TITLE", title: $scope.Labels.BOPT_Title
            },
                {
                    field: "CAPTION", title: $scope.Labels.BOPT_Caption
                },
            {
                field: "LINKURL", title: $scope.Labels.BOPT_LinkURL
            },
    {
        field: "SHOWCAPTIONBTN", title: $scope.Labels.BOPT_CaptionBtn
    },
        //{ field: "BG_IMAGE", template: $("#DownloadDocument").html(), title: "Download" },
        {
            template: "<button kendo-button ng-click='DownloadBanner(#=BANNER_ID#)' id='btnDnldBannerId' class='k-button' ng-cloak title=" + $scope.Labels.BOPT_ViewBanner + "><i class='fa fa-download'></i></button>"
        },
            {
                template: "<button kendo-button ng-click='EditBannerOptions(#=BANNER_ID#)' id='btnBannerOptionsId' class='k-button' ng-cloak title=" + $scope.Labels.BOPT_Edit+ "><i class='k-icon k-i-edit'></i></button>"
            }
    ];
    //DownloadBannerFileAPI
    $scope.BannerOptionsGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Banner Options Grid Export', 'BannerOptionsGrid');
        preventAction = false;
    }
    // Set Grid Properties
    $scope.BannerOptionsGridOptions.dataSource = $scope.LoadBannerOptionsGrid;
    $scope.BannerOptionsGridOptions.autoBind = true;

    //Open View permissions 
    $scope.EditBannerOptions = function (BANNER_ID) {
        if (!(typeof (BANNER_ID) === 'undefined')) {
            $scope.RowData = $filter('filter')($scope.objData, {
                BANNER_ID: BANNER_ID
            })[0];
            commonLssService.LetterPanelId = 'EditBannerOptions';
            commonLssService.SysName = "Edit Banner Options";
            commonLssService.setLetterFormatState({
                LetterTypeLobId: BANNER_ID, _envid: Env, RowData: $scope.RowData
            });
        }
    }

    $scope.DownloadBanner = function (fileDetailId) {
        //fileDetailId = parseInt(e.target.BANNER_ID);
        Env = Env;
        $scope.hideLoading = true;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $http({
            method: 'GET',
            cache: false,
            url: "" + DownloadBannerFileAPI + "?envId=" + Env + "&BannerId=" + fileDetailId + "",
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }

        }).success(function (data, status, headers) {
            var octetStreamMime = 'application/octet-stream';
            var success = false;

            // Get the headers
            headers = headers();
            var info = headers['content-type'].split("|");
            var str = info[0].replace(/~/gi, ' ');
            var filename = str || 'download.bin';
            var contentType = info[1] || octetStreamMime;

            try {

                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], { type: contentType });
                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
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
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], {
                                type: contentType
                            });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);

                            // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                            link.setAttribute("download", filename);

                            // Simulate clicking the download link
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        // Fallback to window.location method
                        try {
                            // Prepare a blob URL
                            // Use application/octet-stream when using window.location to force download
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], {
                                type: octetStreamMime
                            });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {

                // Fallback to window.open method
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

            $scope.hideLoading = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            /******************/


        }).error(function (data, status) {
            $scope.hideLoading = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            console.log("Request failed with status: " + status);

        });
    }
}]);