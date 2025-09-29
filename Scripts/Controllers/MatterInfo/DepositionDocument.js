lssMvcApp.controllerProvider.register("DepositionDocsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {

    updateTokens();
    commonLssService.setTitle("Deposition Documents");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.DepositionDocs) != 'undefined')
            confirmLeavePage(event, $scope.DepositionDocs.$dirty, commonLssService.getTarget())
    });
    var profileData = localStorageService.get("userProfileData");
    $scope.ShowGrid = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    var params = commonLssService.getPopupParameters();
    var Env = localStorageService.get("userProfileData").EnvId;
    var preventAction = false;
    $scope.PartyId = params.partyId;

    $scope.LoadDepositionAddDocs = function () {
        $scope.ShowGrid = true;
        localStorageService.add("cDirty", 'false');
        $scope.LoadDepositionAddDocsGrid.read();
        $scope.grdDepositionDocsOptions.autoBind = true;
    }



    $scope.grdDepositionDocsOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Deposition Docs Grid Export', 'grdDepositionDocs'));

    $scope.LoadDepositionAddDocsGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                preventAction = false;
                $.ajax({
                    url: getallDepositionDocsAPI,
                    data: {
                        envId: Env,
                        partyid: $scope.PartyId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null)
                            options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        pageSize: $scope.grdDepositionDocsOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    DocmanId: { editable: false, nullable: false },
                    DocmanName: { editable: false, nullable: false, type: "string" },
                }
            }
           
        },
         requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.LoadDepositionAddDocs();
    $scope.grdDepositionDocsOptions.dataSource = $scope.LoadDepositionAddDocsGrid;

    $scope.grdDepositionDocsOptions.columns = [
        { field: "DocmanName", title: 'Document Name', minScreenWidth: mobileWidth, filterable: false, template: '<a href="##" ng-click="OpenDepositionDoc(#=DocmanId#)">#=DocmanName#</a>' },

        {
            field: "UploadedBy", title: 'Uploaded By', minScreenWidth: mobileWidth, filterable: false,
        },
        {
            field: "Uploadeddtm", title: 'Uploaded DTM', minScreenWidth: mobileWidth, filterable: false,
        },
        { command: [{ name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], },

    ];

    $scope.grdDepositionDocsOptions.autoBind = false;
    $scope.grdDepositionDocsOptions.editable = { mode: 'inline', confirmation: false };

    $scope.OpenDepositionDoc = function (DocmanId) {

        $http({
            method: 'GET',
            cache: false,
            url: "" + openInvoiceDocumentAPI + "?iEnvId=" + Env + "&iDocManId=" + DocmanId + "&iVersionNum=" + '1' + "&DocManFileDetailsId=0",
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
            //info[0].replace(/^^/g, ' ');
            var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',') || 'download.bin';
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
                var urlCreator = webkitURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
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
                        try {
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], { type: octetStreamMime });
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
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });

    }
    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: "Are you sure you want to delete this document",
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteDepositionDocsAPI,
                            dataType: "json",
                            data: {
                                iEnvId: Env,
                                sKeys: dataItem.DocmanId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                debugger
                                showLssNotification('', "Deposition Document deleted successfully ", 'Success');
                                var grid = $("#grdDepositionDocs").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }

        });

    }

    $scope.grdDepositionDocsOptions.edit = function (e) {

        preventAction = true;
    }
}]);
