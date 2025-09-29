lssMvcApp.controllerProvider.register("CollegeLookUpCtrl", ['$scope', 'commonLssService', 'lssAPIFactory', function ($scope, commonLssService, lssAPIFactory) {

    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("College List");

        //var url = window.location.hash;
        //var Ids = url.substring(url.lastIndexOf('/') + 1);
        var params = commonLssService.getPopupParameters();
        if (params != undefined) {
            var _popupIndicator = params.popupIndicator;
            var Type = params.Type;
            var Role = params.Role;
        }
        //if (_popupIndicator === "POPUP") {
        //    $('#layoutHeader').hide(); //Hide the layout header.
        //    $('#layoutFooter').hide(); //Hide the layout footer.
        //}
        //$scope.Labels = GetScreenLocalizationLabels("CollegeLookup");
        $scope.Labels = commonLssService.getCurrentLabels();

        localStorageService.add("AssignedCollege", null);
        var _envid = localStorageService.get("userProfileData").EnvId;
        $scope.ShowGrid = false;

        $scope.CollegeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS College Grid Export', 'CollegeGrid'));

        $scope.CollegeGridDatasource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', GetCollegeListAPI,
                            {
                                iEnvId: _envid,
                                Collegename: $("#txtCollege").val(),
                                Type: Type,
                                Role: Role
                            })
                        .success(function (result) {
                            options.success(result);
                        })
                        .error(function (result) {
                            alert(result);
                        });
                }
            },
            pageSize: $scope.CollegeGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "CollegeID",
                    fields: {
                        CollegeName: { editable: false, nullable: false },
                    }
                }
            }
        });

        $scope.CollegeGridOptions.autoBind = false;
        $scope.CollegeGridOptions.dataSource = $scope.CollegeGridDatasource;

        $scope.CollegeGridOptions.columns = [{ field: "CollegeID", title: "", hidden: true, menu: false },
            { field: "CollegeName", title: "College Name" },
            {
                command:
                    {
                        name: " ",
                        iconClass: "mdi mdicolor mdi-account mdi-18x",
                        click: function (e) {
                            e.preventDefault();
                            var tr = $(e.target).closest("tr");
                            var data = this.dataItem(tr);
                            localStorageService.add("AssignedCollege", data);
                            window.parent.$("#dlgCollege").data("kendoWindow").close();
                        }
                    }, width: 90
            }];

        $scope.LoadCollegeGrid = function ($event) {
            if ($event !== undefined)
                $event.preventDefault();

            $scope.ShowGrid = true;
            $scope.CollegeGridDatasource.read();
            $scope.CollegeGridOptions.dataSource = $scope.CollegeGridDatasource;
            $scope.CollegeGridOptions.dataSource.page(1);
        }

        $scope.ClearGrid = function ($event) {
            if ($event !== undefined)
                $event.preventDefault();

            $("#txtCollege").val("");
            $scope.ShowGrid = false;
        }
    });

}]);