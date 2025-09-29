lssMvcApp.controllerProvider.register("LawFirmGuideAdditionalDocsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {

    updateTokens();
    commonLssService.setTitle("Guideline Additional Documents");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLFGuideAdditionalDocs) != 'undefined')
            confirmLeavePage(event, $scope.frmLFGuideAdditionalDocs.$dirty, commonLssService.getTarget())
    });
    var profileData = localStorageService.get("userProfileData");
    $scope.ShowGrid = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    var params = commonLssService.getPopupParameters();
    $scope.guidelineAcceptedId = params.GuidelineAcceptedId;

    $scope.LoadGuidelineAddDocs = function () {
        $scope.ShowGrid = true;
        localStorageService.add("cDirty", 'false');
        $scope.LoadGuidelineAddDocsGrid.read();
        $scope.grdLFGuideAdditionalDocsOptions.autoBind = true;
        //$scope.grdLFGuideAdditionalDocsOptions.setDataSource($scope.LoadGuidelineAddDocsGrid);
        //$scope.grdLFGuideAdditionalDocsOptions.dataSource.page(1);
    }



    $scope.grdLFGuideAdditionalDocsOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Guidelines Additional Docs Grid Export', 'grdLFGuideAdditionalDocs'));

    $scope.LoadGuidelineAddDocsGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: allAdditionalDocsAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iguidelineAcceptedId: $scope.guidelineAcceptedId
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
        serverPaging: true,
        //serverSorting: true,
        //serverFiltering: true,
        pageSize: $scope.grdLFGuideAdditionalDocsOptions.pageable.pageSize,
        schema: {
            model: {
                id: "",
                fields: {
                    AdditionalDocumentId: { editable: false, nullable: false },
                    Additional_Documents: { editable: false, nullable: true, type: "string" },
                    AdditionalDocuments: { editable: false, nullable: true, type: "string" },
                }
            },
            total: function (response) {
                if (response.length > 0) {
                    var totalrows = response[0].TotalRows;
                    if (totalrows == 0)
                        return 0;
                    else
                        return totalrows;
                }
            }
        }

    });

    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var fieldName = $scope.GetGridFieldName(fValue['field']);
                    gridFilter.push({ field: fieldName, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };
    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'Additional_Documents':
                return 'DOCUMENT_NAME';
            case 'AdditionalDocuments':
                return 'FILE_NAME';
        }
    }

    $scope.GridSortData = [{
        key: "CompanyName", Value: "company_name"
    }, {
        key: "Additional_Documents", Value: "DOCUMENT_NAME"
    }, {
        key: "AdditionalDocuments", Value: "FILE_NAME"
    }];
    $scope.sortOrderData = "";
    function sortColumn(sortData) {
        if (sortData.length != 0) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key == sortData[0].field) {
                    $scope.value = $scope.GridSortData[i].Value;
                    break;
                }
            }
            $scope.sortOrderData = $scope.value + " " + sortData[0].dir + '';
        }
    }
    function filterColumn(filterData) {

        $scope.Datafilter = "";
        if (filterData.length != 0) {
            for (var j = 0; j <= filterData.length - 1; j++) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key == filterData[j].field) {

                        var field = $scope.GridSortData[i].Value;
                        var isDate = false;
                        if (filterData[j].field.indexOf('_dt') > 0) {
                            field = 'CAST (' + field + ' AS DATE) ';
                            isDate = true;
                        }

                        switch (filterData[j].operator) {
                            case "eq":
                                if (isDate) {
                                    $scope.Datafilter = field + ' = ' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' like ' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "neq":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <> ' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' not like ' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "startswith":
                                $scope.Datafilter = field + ' like ' + "'" + filterData[j].value + "%'";
                                break;
                            case "endswith":
                                $scope.Datafilter = field + ' like' + "'%" + filterData[j].value + "'";
                                break;
                            case "contains":
                                $scope.Datafilter = field + ' like' + "'%" + filterData[j].value + "%'";
                                break;
                            case "doesnotcontain":
                                $scope.Datafilter = field + ' not like' + "'%" + filterData[j].value + "%'";
                                break;
                            case "gte":
                                if (isDate) {
                                    $scope.Datafilter = field + ' >=' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                }
                                else {
                                    $scope.Datafilter = field + ' >=' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "gt":
                                if (isDate) {
                                    $scope.Datafilter = field + ' >' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' >' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "lte":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <=' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                } else {
                                    $scope.Datafilter = field + ' <=' + "'" + filterData[j].value + "'";
                                }
                                break;
                            case "lt":
                                if (isDate) {
                                    $scope.Datafilter = field + ' <' + "'" + kendo.toString(filterData[j].value, 'yyyy-MM-dd') + "'";
                                }
                                else {
                                    $scope.Datafilter = field + ' <' + "'" + filterData[j].value + "'";
                                }
                                break;

                            case "isnull":
                                $scope.Datafilter = field + " IS NULL ";
                                break;
                            case "isnotnull":
                                $scope.Datafilter = field + " IS NOT NULL ";
                                break;
                        }
                    }
                }
                $scope.gridFilterData += $scope.Datafilter + " and ";
            }
        }
    }
    $scope.LoadGuidelineAddDocs();
    $scope.grdLFGuideAdditionalDocsOptions.dataSource = $scope.LoadGuidelineAddDocsGrid;

    $scope.grdLFGuideAdditionalDocsOptions.columns = [
        {
            field: "Additional_Documents", title: $scope.Labels.lblAdditionalDocType, minScreenWidth: mobileWidth, filterable: false,
        },
        { field: "AdditionalDocuments", title: $scope.Labels.lblAdditionalDocumentName, minScreenWidth: mobileWidth, filterable: false, template: '<a href="##" ng-click="downloadAdditionalDocs(#=AdditionalDocumentId#)" >#=AdditionalDocuments#</a>' }
    ];

    $scope.grdLFGuideAdditionalDocsOptions.autoBind = false;
    $scope.grdLFGuideAdditionalDocsOptions.editable = "inline";
    $scope.grdLFGuideAdditionalDocsOptions.groupable = false;
    $scope.downloadAdditionalDocs = function (guidelineAddDocId) {
        $http({
            method: 'GET',
            cache: false,
            url: "" + downloadAdditionalDocsAPI + "?iEnvId=" + profileData.EnvId + "&iguidelineAddDocId=" + guidelineAddDocId,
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
            var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',').replace('**', ';') || 'download.bin';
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

}]);
